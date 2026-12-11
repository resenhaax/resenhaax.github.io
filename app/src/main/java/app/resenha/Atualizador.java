package app.resenha;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Confere a última versão publicada no GitHub e avisa por notificação (no máx. 1 consulta a cada 3 h). */
final class Atualizador {
    static final String REPO = "esj24122017-cyber/Resenha-call";
    static final String APK = "https://github.com/" + REPO + "/releases/latest/download/Resenha.apk";
    private static final String API = "https://api.github.com/repos/" + REPO + "/releases/latest";
    private static final long INTERVALO = 3L * 60 * 60 * 1000;
    private static final Pattern BUILD = Pattern.compile("Build #(\\d+)");

    private Atualizador() {}

    static void verificar(final Context ctx, final boolean forcar) {
        final Context app = ctx.getApplicationContext();
        final SharedPreferences sp = app.getSharedPreferences("upd", Context.MODE_PRIVATE);
        long agora = System.currentTimeMillis();
        if (!forcar && agora - sp.getLong("ultima", 0) < INTERVALO) return;
        sp.edit().putLong("ultima", agora).apply();
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(API).openConnection();
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setRequestProperty("Accept", "application/vnd.github+json");
                if (c.getResponseCode() != 200) return;
                StringBuilder sb = new StringBuilder();
                try (InputStream in = c.getInputStream()) {
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0 && sb.length() < 200000) sb.append(new String(buf, 0, n, "UTF-8"));
                }
                Matcher m = BUILD.matcher(sb);
                if (!m.find()) return;
                long nova = Long.parseLong(m.group(1));
                long atual = app.getPackageManager().getPackageInfo(app.getPackageName(), 0).getLongVersionCode();
                if (nova > atual && sp.getLong("avisada", 0) != nova) {
                    sp.edit().putLong("avisada", nova).apply();
                    avisar(app, nova);
                }
            } catch (Exception ignored) {
            } finally {
                if (c != null) c.disconnect();
            }
        }, "resenha-upd").start();
    }

    private static void avisar(Context ctx, long build) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.createNotificationChannel(new NotificationChannel("resenha_upd", "Atualizações", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent pi = PendingIntent.getActivity(ctx, 10, new Intent(Intent.ACTION_VIEW, Uri.parse(APK)),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(ctx, "resenha_upd")
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle("Nova versão do Resenha")
                .setContentText("Toque para baixar a versão " + build + " e instalar por cima.")
                .setContentIntent(pi)
                .setAutoCancel(true)
                .build();
        nm.notify(20, n);
    }
}
