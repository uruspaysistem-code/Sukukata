package my.ktlabs.sukukataria;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

/** Memaparkan permainan yang dibungkus dalam assets. Internet hanya digunakan untuk bilik lawan. */
public class MainActivity extends Activity {
    private static final String HOS = "sukukata.ktlabs.my";
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean adaSuara;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle keadaan) {
        super.onCreate(keadaan);
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || tts == null) return;
            for (Locale l : new Locale[]{new Locale("ms", "MY"), new Locale("in", "ID")}) {
                int r = tts.setLanguage(l);
                if (r >= TextToSpeech.LANG_AVAILABLE) { adaSuara = true; break; }
            }
            tts.setSpeechRate(0.75f);
        });

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#7FD6FF"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web.addJavascriptInterface(new Suara(), "Suara");
        web.setWebViewClient(new Klien());

        FrameLayout bingkai = new FrameLayout(this);
        bingkai.setBackgroundColor(Color.parseColor("#3B2F7D"));
        bingkai.addView(web, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            bingkai.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(bingkai);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::kembali);
        }
        web.loadUrl("https://" + HOS + "/");
    }

    private void kembali() {
        if (web.getUrl() != null && web.getUrl().contains("privasi") && web.canGoBack()) { web.goBack(); return; }
        web.evaluateJavascript("window.kembali?window.kembali():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { kembali(); }

    @Override protected void onPause() { if (tts != null) tts.stop(); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() {
        if (tts != null) { tts.shutdown(); tts = null; }
        web.destroy();
        super.onDestroy();
    }

    /** Digunakan oleh halaman permainan sahaja; tiada kandungan luar dimuatkan dalam WebView ini. */
    private final class Suara {
        @JavascriptInterface public boolean ada() { return adaSuara; }
        @JavascriptInterface public void sebut(String t) {
            if (adaSuara && t != null && t.length() < 60 && tts != null) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "kata");
        }
        @JavascriptInterface public void salin(String t) {
            if (t == null || !t.matches("\\d{5}")) return;
            runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Kod bilik", t)));
        }
    }

    private final class Klien extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (!HOS.equals(u.getHost())) return kosong();
            String p = u.getPath() == null ? "/" : u.getPath();
            if (p.startsWith("/api/")) return null;
            if (p.equals("/")) p = "/index.html";
            if (p.equals("/privasi")) p = "/privasi.html";
            String jenis = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".png") ? "image/png" : null;
            if (jenis == null) return kosong();
            try {
                return new WebResourceResponse(jenis, jenis.startsWith("text") ? "utf-8" : null, getAssets().open(p.substring(1)));
            } catch (IOException e) {
                return kosong();
            }
        }

        private WebResourceResponse kosong() {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Tiada", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        /** Hanya halaman permainan dibuka di sini. Pautan e-mel pada dasar privasi dibuka dalam aplikasi e-mel. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if ("https".equals(u.getScheme()) && HOS.equals(u.getHost())) return false;
            if ("mailto".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_SENDTO, u)); } catch (RuntimeException ignored) { }
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    }
}
