package com.nacho.vocably;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Voz de Android para la parte web de la app. La web lo usa a través de src/lib/nativeSpeech.ts,
 * que arma un speechSynthesis encima, así los parlantes de siempre suenan también dentro del APK.
 */
@CapacitorPlugin(name = "VocablySpeech")
public class VocablySpeechPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ready = false;
    private final List<Runnable> waiting = new ArrayList<>();

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), status -> {
            synchronized (waiting) {
                ready = status == TextToSpeech.SUCCESS;
                if (ready) {
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) { emit(id, "start"); }
                        @Override public void onDone(String id) { emit(id, "end"); }
                        @Override public void onError(String id) { emit(id, "error"); }
                        @Override public void onStop(String id, boolean interrupted) { emit(id, "end"); }
                    });
                }
                for (Runnable task : waiting) task.run();
                waiting.clear();
            }
        });
    }

    private void emit(String id, String type) {
        JSObject data = new JSObject();
        data.put("id", id);
        data.put("type", type);
        notifyListeners("speech", data);
    }

    private void whenReady(Runnable task) {
        synchronized (waiting) {
            if (tts != null && ready) task.run();
            else waiting.add(task);
        }
    }

    @PluginMethod
    public void speak(PluginCall call) {
        final String id = call.getString("id", "0");
        final String text = call.getString("text", "");
        final String lang = call.getString("lang", "es-AR");
        final float rate = call.getFloat("rate", 1f);
        call.resolve();
        whenReady(() -> {
            if (!ready) { emit(id, "error"); return; }
            Locale locale = Locale.forLanguageTag(lang);
            int result = tts.setLanguage(locale);
            if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                result = tts.setLanguage(new Locale(locale.getLanguage()));
            }
            if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                emit(id, "error");
                return;
            }
            tts.setSpeechRate(rate);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
        });
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        if (tts != null && ready) tts.stop();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) tts.shutdown();
        tts = null;
    }
}
