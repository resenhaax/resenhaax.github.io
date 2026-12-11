// Sem janela de console no Windows
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};

/// O app é uma moldura nativa do site: sempre a versão mais nova, mesma sala, mesma lógica.
const SITE: &str = "https://esj24122017-cyber.github.io/Resenha-call/app/";

/// Chromium (WebView2) sem "economia" de fundo: a call e os timers continuam com a janela escondida.
#[cfg(windows)]
const ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,CalculateNativeWinOcclusion \
--enable-gpu-rasterization --enable-zero-copy --disable-background-timer-throttling --disable-renderer-backgrounding \
--disable-backgrounding-occluded-windows --autoplay-policy=no-user-gesture-required";

/// Número do build (vem do GitHub Actions). 0 = compilação local: sem aviso de atualização.
const BUILD: &str = match option_env!("BUILD_NUMBER") {
    Some(b) => b,
    None => "0",
};

/// Roda dentro do site: confere a última versão no GitHub e mostra uma faixa "Atualizar".
const AVISO_UPDATE: &str = r#"
window.ResenhaPC=true;
(()=>{const B=+"__BUILD__"||0,R="esj24122017-cyber/Resenha-call";if(!B)return;
async function c(){try{const r=await fetch("https://api.github.com/repos/"+R+"/releases/latest");if(!r.ok)return;
const m=/Build #(\d+)/.exec((await r.json()).body||"");if(!m||+m[1]<=B||document.getElementById("rs-upd"))return;
const a=document.createElement("a");a.id="rs-upd";a.href="https://github.com/"+R+"/releases/latest/download/Resenha-Setup.exe";
a.textContent="Nova versão do Resenha disponível — clique para atualizar";
a.style.cssText="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#5865f2;color:#fff;font:600 14px system-ui;padding:10px 16px;border-radius:12px;text-decoration:none;box-shadow:0 6px 24px #0008";
document.body.appendChild(a);setTimeout(()=>a.remove(),20000)}catch(e){}}
setTimeout(c,8000);setInterval(c,3*3600*1000)})();
"#;

fn mostrar(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

#[allow(deprecated)]
fn main() {
    tauri::Builder::default()
        // um só Resenha aberto: abrir de novo só traz a janela de volta
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            mostrar(app);
        }))
        .setup(|app| {
            let url = SITE.parse().expect("url do site");
            #[allow(unused_mut)]
            let mut b = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("Resenha")
                .inner_size(1100.0, 760.0)
                .min_inner_size(380.0, 520.0)
                .initialization_script(&AVISO_UPDATE.replace("__BUILD__", BUILD));
            #[cfg(windows)]
            {
                b = b.additional_browser_args(ARGS);
            }
            let janela = b.build()?;

            // fechar (X) = ir para a bandeja; a call continua
            let alvo = janela.clone();
            janela.on_window_event(move |e| {
                if let WindowEvent::CloseRequested { api, .. } = e {
                    api.prevent_close();
                    let _ = alvo.hide();
                }
            });

            let abrir = MenuItem::with_id(app, "abrir", "Abrir Resenha", true, None::<&str>)?;
            let sair = MenuItem::with_id(app, "sair", "Sair", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&abrir, &sair])?;
            let mut t = TrayIconBuilder::new()
                .tooltip("Resenha")
                .menu(&menu)
                .menu_on_left_click(false)
                .on_menu_event(|app, ev| match ev.id.as_ref() {
                    "abrir" => mostrar(app),
                    "sair" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, ev| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = ev
                    {
                        mostrar(tray.app_handle());
                    }
                });
            if let Some(i) = app.default_window_icon() {
                t = t.icon(i.clone());
            }
            t.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Resenha");
}
