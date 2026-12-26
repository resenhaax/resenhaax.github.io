// nexo-video <ffmpeg> <args...>  | stdin: oferta SDP (1 linha JSON) | stdout: resposta | stderr: medições
use std::{process::Stdio, sync::{Arc, atomic::{AtomicU32, Ordering::Relaxed}}, time::{Duration, Instant}};
use tokio::{io::{self, AsyncBufReadExt, AsyncReadExt, BufReader}, process::Command};
use webrtc::{dtls::extension::extension_use_srtp::SrtpProtectionProfile as P, api::{setting_engine::SettingEngine, interceptor_registry::register_default_interceptors, media_engine::{MediaEngine, MIME_TYPE_H264}, APIBuilder},
  interceptor::registry::Registry, media::Sample, peer_connection::{configuration::RTCConfiguration, peer_connection_state::RTCPeerConnectionState as E, sdp::session_description::RTCSessionDescription},
  rtcp::receiver_report::ReceiverReport, rtp_transceiver::rtp_codec::RTCRtpCodecCapability, track::track_local::{track_local_static_sample::TrackLocalStaticSample, TrackLocal}};
const INI: [u8; 4] = [0, 0, 0, 1];
type R = Result<(), Box<dyn std::error::Error + Send + Sync>>;

#[tokio::main]
async fn main() -> R {
  let args: Vec<String> = std::env::args().skip(1).collect();
  let mut entrada = BufReader::new(io::stdin()).lines();
  let oferta: RTCSessionDescription = serde_json::from_str(&entrada.next_line().await?.ok_or("sem oferta")?)?;
  let mut m = MediaEngine::default(); m.register_default_codecs()?;
  let reg = register_default_interceptors(Registry::new(), &mut m)?; // inclui reenvio de pacotes (NACK)
  let mut se = SettingEngine::default(); se.set_srtp_protection_profiles(vec![P::Srtp_Aead_Aes_128_Gcm, P::Srtp_Aes128_Cm_Hmac_Sha1_80]);
  let pc = APIBuilder::new().with_setting_engine(se).with_media_engine(m).with_interceptor_registry(reg).build().new_peer_connection(RTCConfiguration::default()).await?;
  let pista = Arc::new(TrackLocalStaticSample::new(RTCRtpCodecCapability { mime_type: MIME_TYPE_H264.into(), clock_rate: 90000,
    sdp_fmtp_line: "level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42e01f".into(), ..Default::default() }, "v".into(), "nexo".into()));
  let envio = pc.add_track(pista.clone() as Arc<dyn TrackLocal + Send + Sync>).await?;
  let perda = Arc::new(AtomicU32::new(0)); let p2 = perda.clone();
  tokio::spawn(async move { while let Ok((pacotes, _)) = envio.read_rtcp().await {
    for p in pacotes { if let Some(r) = p.as_any().downcast_ref::<ReceiverReport>() { for x in &r.reports { p2.store(x.fraction_lost as u32 * 100 / 256, Relaxed) } } } } });
  pc.on_peer_connection_state_change(Box::new(|s| { eprintln!("[rust] conexão: {s}"); if s == E::Failed || s == E::Closed { std::process::exit(0) } Box::pin(async {}) }));
  pc.set_remote_description(oferta).await?;
  let resposta = pc.create_answer(None).await?;
  let mut pronto = pc.gathering_complete_promise().await;
  pc.set_local_description(resposta).await?; let _ = pronto.recv().await;
  println!("{}", serde_json::to_string(&pc.local_description().await.ok_or("sem resposta")?)?);
  tokio::spawn(async move { let _ = entrada.next_line().await; std::process::exit(0) }); // o Python saiu
  loop {
    if let Err(e) = transmitir(&args, &pista, &perda).await { eprintln!("[rust] captura caiu ({e}); reabrindo") }
    tokio::time::sleep(Duration::from_millis(300)).await;
  }
}

async fn transmitir(args: &[String], pista: &TrackLocalStaticSample, perda: &AtomicU32) -> R {
  let mut cmd = Command::new(&args[0]); cmd.args(&args[1..]).stdin(Stdio::null()).stdout(Stdio::piped()).kill_on_drop(true);
  #[cfg(windows)] cmd.creation_flags(0x8000); // prioridade acima do normal
  let mut f = cmd.spawn()?;
  let mut s = BufReader::with_capacity(1 << 20, f.stdout.take().ok_or("sem saída")?);
  let (mut cab, mut config) = ([0u8; 13], Vec::new());
  s.read_exact(&mut cab).await?;
  let (mut ant, mut marco, mut n, mut total, mut pior) = (Instant::now(), Instant::now(), 0u32, 0usize, 0u128);
  loop {
    let mut c = [0u8; 11]; s.read_exact(&mut c).await?;
    let mut d = vec![0; u32::from_be_bytes([0, c[1], c[2], c[3]]) as usize + 4]; s.read_exact(&mut d).await?; d.truncate(d.len() - 4);
    if c[0] != 9 || d.len() < 6 { continue }
    if d[1] == 0 { // SPS e PPS
      config.clear(); let (a, mut i) = (&d[5..], 5);
      for g in 0..2 { let q = a[i] & if g == 0 { 31 } else { 255 }; i += 1;
        for _ in 0..q { let t = u16::from_be_bytes([a[i], a[i + 1]]) as usize; config.extend(INI); config.extend(&a[i + 2..i + 2 + t]); i += 2 + t } }
      continue
    }
    let mut q = if d[0] >> 4 == 1 { config.clone() } else { Vec::new() };
    let mut i = 5;
    while i + 4 <= d.len() { let t = u32::from_be_bytes(d[i..i + 4].try_into()?) as usize; if i + 4 + t > d.len() { break } q.extend(INI); q.extend(&d[i + 4..i + 4 + t]); i += 4 + t }
    let passou = ant.elapsed(); ant = Instant::now();
    n += 1; total += q.len(); pior = pior.max(passou.as_millis());
    pista.write_sample(&Sample { data: q.into(), duration: passou, ..Default::default() }).await?;
    let seg = marco.elapsed().as_secs_f64();
    if seg >= 5.0 {
      eprintln!("[rust] {:.0} fps | {:.1} Mbps | maior pausa {pior} ms | perda no Wi-Fi {}%", n as f64 / seg, total as f64 * 8e-6 / seg, perda.load(Relaxed));
      (marco, n, total, pior) = (Instant::now(), 0, 0, 0);
    }
  }
}
