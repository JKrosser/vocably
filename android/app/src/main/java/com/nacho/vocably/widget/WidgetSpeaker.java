package com.nacho.vocably.widget;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.widget.Toast;

import java.util.Locale;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.R;

/**
 * Pronuncia una palabra con la voz de Android, directo desde el widget.
 * Usa goAsync() para que Android no corte el proceso mientras habla, y suelta todo al terminar
 * (o a los 8 segundos, lo que pase primero).
 */
final class WidgetSpeaker {
    private WidgetSpeaker() {}

    private static final long MAX_MS = 8000;

    /** Columnas de WidgetWords: es, en, de, it, pt, fr. */
    private static final Locale[] LOCALES = {
        new Locale("es", "AR"),
        Locale.US,
        Locale.GERMANY,
        Locale.ITALY,
        new Locale("pt", "BR"),
        Locale.FRANCE,
    };
    private static final Locale[] FALLBACKS = {
        new Locale("es"), Locale.ENGLISH, Locale.GERMAN, Locale.ITALIAN, new Locale("pt"), Locale.FRENCH,
    };

    private static TextToSpeech current;

    static void speak(Context context, String text, int column, BroadcastReceiver.PendingResult pending) {
        final Context app = context.getApplicationContext();
        final Handler main = new Handler(Looper.getMainLooper());
        final boolean[] done = {false};
        final TextToSpeech[] holder = new TextToSpeech[1];

        final Runnable finish = () -> {
            if (done[0]) return;
            done[0] = true;
            if (holder[0] != null) {
                holder[0].shutdown();
                if (current == holder[0]) current = null;
            }
            pending.finish();
        };
        main.postDelayed(finish, MAX_MS);

        // Si todavía estaba hablando la palabra anterior, la cortamos.
        if (current != null) {
            current.stop();
            current.shutdown();
            current = null;
        }

        holder[0] = new TextToSpeech(app, status -> {
            if (status != TextToSpeech.SUCCESS) {
                main.post(() -> {
                    Toast.makeText(app, AppLanguage.wrap(app).getText(R.string.voice_none), Toast.LENGTH_SHORT).show();
                    finish.run();
                });
                return;
            }
            TextToSpeech tts = holder[0];
            if (!setLanguage(tts, column)) {
                main.post(() -> {
                    Context texts = AppLanguage.wrap(app);
                    String name = texts.getResources().getStringArray(R.array.lang_names)[column];
                    Toast.makeText(app, texts.getString(R.string.voice_missing, name), Toast.LENGTH_LONG).show();
                    finish.run();
                });
                return;
            }
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) { main.post(finish); }
                @Override public void onError(String id) { main.post(finish); }
            });
            tts.setSpeechRate(0.9f);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "vocably-widget");
        });
        current = holder[0];
    }

    private static boolean setLanguage(TextToSpeech tts, int column) {
        int result = tts.setLanguage(LOCALES[column]);
        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
            result = tts.setLanguage(FALLBACKS[column]);
        }
        return result != TextToSpeech.LANG_MISSING_DATA && result != TextToSpeech.LANG_NOT_SUPPORTED;
    }
}
