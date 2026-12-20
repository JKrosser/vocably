package com.nacho.vocably;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final String FALLBACK_URL = "https://jkrosser.github.io/vocably/";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Voz de Android para los parlantes de la app (el WebView no trae speechSynthesis).
        registerPlugin(VocablySpeechPlugin.class);
        super.onCreate(savedInstanceState);
        openIncoming(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openIncoming(intent);
    }

    /** Texto elegido en otra app: abre la web en #traducir=… o #corregir=… (src/features/share/incomingText.ts). */
    private void openIncoming(Intent intent) {
        if (intent == null || getBridge() == null) return;
        String kind = intent.getStringExtra(ProcessTextActivity.EXTRA_KIND);
        String text = intent.getStringExtra(ProcessTextActivity.EXTRA_TEXT);
        if (kind == null || text == null) return;
        intent.removeExtra(ProcessTextActivity.EXTRA_KIND);
        intent.removeExtra(ProcessTextActivity.EXTRA_TEXT);

        String base = getBridge().getConfig().getServerUrl();
        if (base == null || base.isEmpty()) base = FALLBACK_URL;
        int cut = base.indexOf('#');
        if (cut >= 0) base = base.substring(0, cut);
        final String url = base + "#" + kind + "=" + Uri.encode(text);
        final WebView webView = getBridge().getWebView();
        webView.post(() -> webView.loadUrl(url));
    }
}
