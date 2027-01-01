package com.nacho.vocably.widget;

import android.annotation.SuppressLint;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.DictationActivity;
import com.nacho.vocably.MainActivity;
import com.nacho.vocably.R;

/**
 * Traduce la frase del widget a otro idioma sin abrir nada: mientras tanto el widget muestra que está cargando.
 * Usa la misma página mini que la ventanita de dictado (…/#mini=traducir&texto=…&fondo=1), en un WebView sin
 * pantalla, así la traducción sale igual que en la app. Se suelta al terminar o a los 30 segundos.
 */
final class WidgetTranslator {
    private WidgetTranslator() {}

    private static final long MAX_MS = 30000;
    private static final String HOST = Uri.parse(MainActivity.FALLBACK_URL).getHost();

    @SuppressLint("SetJavaScriptEnabled")
    static void translate(Context context, String lang, String tone, String source, BroadcastReceiver.PendingResult pending) {
        final Context app = context.getApplicationContext();
        final Handler main = new Handler(Looper.getMainLooper());
        final WebView[] holder = new WebView[1];
        final boolean[] done = {false};

        /** ok: el resultado ya quedó guardado. Si no, se avisa y el widget vuelve a como estaba. */
        final class Finisher {
            void finish(boolean ok) {
                if (done[0]) return;
                done[0] = true;
                main.removeCallbacksAndMessages(null);
                if (!ok) Toast.makeText(app, AppLanguage.wrap(app).getText(R.string.tw_translate_failed), Toast.LENGTH_LONG).show();
                TextWidgetStore.clearLoading(app);
                TextWidgetProvider.refreshAll(app);
                if (holder[0] != null) {
                    holder[0].stopLoading();
                    holder[0].destroy();
                    holder[0] = null;
                }
                if (pending != null) pending.finish();
            }
        }
        final Finisher finisher = new Finisher();

        main.post(() -> {
            try {
                WebView web = new WebView(app);
                holder[0] = web;
                WebSettings settings = web.getSettings();
                settings.setJavaScriptEnabled(true);
                // Mismo almacenamiento que la app: idioma base y memoria del traductor.
                settings.setDomStorageEnabled(true);
                web.addJavascriptInterface(new Object() {
                    private boolean saved;

                    @JavascriptInterface
                    public void save(String json) {
                        if (json == null || json.length() > 20000) return;
                        main.post(() -> saved = TextWidgetStore.save(app, json) || saved);
                    }

                    @JavascriptInterface
                    public void close() {
                        main.post(() -> finisher.finish(saved));
                    }

                    @JavascriptInterface
                    public void fail(String message) {
                        main.post(() -> finisher.finish(false));
                    }
                }, "VocablyMini");
                web.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        Uri uri = request.getUrl();
                        return !("https".equals(uri.getScheme()) && HOST.equals(uri.getHost()));
                    }

                    @Override
                    public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                        if (request.isForMainFrame()) finisher.finish(false);
                    }
                });
                web.loadUrl(DictationActivity.miniUrl("traducir", lang, tone, source) + "&fondo=1");
            } catch (RuntimeException e) {
                // Sin WebView disponible (se está actualizando, por ejemplo).
                finisher.finish(false);
            }
        });
        main.postDelayed(() -> finisher.finish(false), MAX_MS);
    }
}
