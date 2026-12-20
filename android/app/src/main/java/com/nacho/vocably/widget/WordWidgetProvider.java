package com.nacho.vocably.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;

import com.nacho.vocably.MainActivity;
import com.nacho.vocably.R;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Widget de pantalla de inicio: la palabra del día en español y su traducción a un idioma.
 * El parlante pronuncia con la voz de Android (TextToSpeech), sin abrir nada.
 * Tocar el resto del widget abre la app.
 */
public class WordWidgetProvider extends AppWidgetProvider {

    static final String ACTION_NEXT = "com.nacho.vocably.widget.NEXT";
    static final String ACTION_LANG = "com.nacho.vocably.widget.LANG";
    static final String ACTION_SPEAK = "com.nacho.vocably.widget.SPEAK";
    static final String EXTRA_COLUMN = "column";

    private static final String PREFS = "vocably_widget";
    private static final String KEY_SKIP = "skip";
    private static final String KEY_LANG = "lang";

    /** Etiquetas de los idiomas de traducción (columnas 1 a 5 de WidgetWords). */
    private static final String[] LANG_CODES = {"EN", "DE", "IT", "PT", "FR"};

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            manager.updateAppWidget(id, render(context));
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (ACTION_SPEAK.equals(action)) {
            int column = intent.getIntExtra(EXTRA_COLUMN, 0);
            String[] word = currentWord(context);
            WidgetSpeaker.speak(context, word[column], column, goAsync());
            return;
        }
        if (ACTION_NEXT.equals(action) || ACTION_LANG.equals(action)) {
            SharedPreferences prefs = prefs(context);
            if (ACTION_NEXT.equals(action)) {
                prefs.edit().putInt(KEY_SKIP, (prefs.getInt(KEY_SKIP, 0) + 1) % WidgetWords.WORDS.length).apply();
            } else {
                prefs.edit().putInt(KEY_LANG, (prefs.getInt(KEY_LANG, 0) + 1) % LANG_CODES.length).apply();
            }
            refreshAll(context);
            return;
        }
        super.onReceive(context, intent);
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, WordWidgetProvider.class));
        for (int id : ids) {
            manager.updateAppWidget(id, render(context));
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Días desde 1970 de la fecha local de hoy: misma cuenta que el widget de Claude, así muestran la misma palabra. */
    private static long localDay() {
        Calendar local = Calendar.getInstance();
        Calendar utc = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        utc.clear();
        utc.set(local.get(Calendar.YEAR), local.get(Calendar.MONTH), local.get(Calendar.DAY_OF_MONTH));
        return utc.getTimeInMillis() / 86400000L;
    }

    static String[] currentWord(Context context) {
        int n = WidgetWords.WORDS.length;
        long index = (localDay() + prefs(context).getInt(KEY_SKIP, 0)) % n;
        if (index < 0) index += n;
        return WidgetWords.WORDS[(int) index];
    }

    private static RemoteViews render(Context context) {
        String[] word = currentWord(context);
        int lang = prefs(context).getInt(KEY_LANG, 0) % LANG_CODES.length;
        int column = lang + 1;

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_word);
        views.setTextViewText(R.id.widget_word, word[0]);
        views.setTextViewText(R.id.widget_lang, LANG_CODES[lang]);
        views.setTextViewText(R.id.widget_translation, word[column]);
        views.setContentDescription(R.id.widget_speak_es, "Escuchar " + word[0]);
        views.setContentDescription(R.id.widget_speak_tr, "Escuchar " + word[column]);
        views.setContentDescription(R.id.widget_lang, "Idioma " + LANG_CODES[lang] + ", cambiar");

        views.setOnClickPendingIntent(R.id.widget_root, openApp(context));
        views.setOnClickPendingIntent(R.id.widget_speak_es, broadcast(context, ACTION_SPEAK, 0, 10));
        views.setOnClickPendingIntent(R.id.widget_speak_tr, broadcast(context, ACTION_SPEAK, column, 11));
        views.setOnClickPendingIntent(R.id.widget_lang, broadcast(context, ACTION_LANG, 0, 12));
        views.setOnClickPendingIntent(R.id.widget_next, broadcast(context, ACTION_NEXT, 0, 13));
        return views;
    }

    private static PendingIntent openApp(Context context) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(context, 1, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent broadcast(Context context, String action, int column, int requestCode) {
        Intent intent = new Intent(context, WordWidgetProvider.class);
        intent.setAction(action);
        intent.putExtra(EXTRA_COLUMN, column);
        // Un URI distinto por botón para que Android no mezcle los PendingIntent.
        intent.setData(Uri.parse("vocably-widget://" + action + "/" + column));
        return PendingIntent.getBroadcast(context, requestCode, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
