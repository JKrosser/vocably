package com.nacho.vocably.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StyleSpan;
import android.net.Uri;
import android.widget.RemoteViews;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.MainActivity;
import com.nacho.vocably.R;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Widget de pantalla de inicio: la palabra del día en el idioma base y su traducción a los otros cinco.
 * El parlante pronuncia con la voz de Android (TextToSpeech), sin abrir nada.
 * Tocar el resto del widget abre la app.
 */
public class WordWidgetProvider extends AppWidgetProvider {

    static final String ACTION_NEXT = "com.nacho.vocably.widget.NEXT";
    static final String ACTION_LANG = "com.nacho.vocably.widget.LANG";
    static final String ACTION_SPEAK = "com.nacho.vocably.widget.SPEAK";
    static final String ACTION_THEME = "com.nacho.vocably.widget.THEME";
    static final String EXTRA_COLUMN = "column";

    private static final String PREFS = "vocably_widget";
    private static final String KEY_SKIP = "skip";
    private static final String KEY_LANG = "lang";
    private static final String KEY_THEME = "theme";

    /** Etiquetas de los idiomas, en el orden de las columnas de WidgetWords. */
    private static final String[] LANG_CODES = {"ES", "EN", "DE", "IT", "PT", "FR"};

    private static final int[] ROWS = {R.id.widget_row0, R.id.widget_row1, R.id.widget_row2, R.id.widget_row3, R.id.widget_row4};
    private static final int[] TAGS = {R.id.widget_tag0, R.id.widget_tag1, R.id.widget_tag2, R.id.widget_tag3, R.id.widget_tag4};
    private static final int[] WORDS = {R.id.widget_tr0, R.id.widget_tr1, R.id.widget_tr2, R.id.widget_tr3, R.id.widget_tr4};
    private static final int[] EARS = {R.id.widget_ear0, R.id.widget_ear1, R.id.widget_ear2, R.id.widget_ear3, R.id.widget_ear4};

    /** Colores que va pasando la paleta. El primero (Vocably) es el de siempre. */
    private static final class Theme {
        final int bg, chipLit, chip, pill, ring, ink, soft, onAccent;
        Theme(int bg, int chipLit, int chip, int pill, int ring, String ink, String soft, String onAccent) {
            this.bg = bg; this.chipLit = chipLit; this.chip = chip; this.pill = pill; this.ring = ring;
            this.ink = Color.parseColor(ink); this.soft = Color.parseColor(soft); this.onAccent = Color.parseColor(onAccent);
        }
    }
    /** En el mismo orden que theme_names (strings.xml). */
    private static final Theme[] THEMES = {
        new Theme(R.drawable.widget_bg_vocably, R.drawable.widget_chip_lit_vocably, R.drawable.widget_chip_vocably,
                R.drawable.widget_pill_vocably, R.drawable.widget_ring_vocably, "#F2F3F5", "#9AA0A8", "#101114"),
        new Theme(R.drawable.widget_bg_rosa, R.drawable.widget_chip_lit_rosa, R.drawable.widget_chip_rosa,
                R.drawable.widget_pill_rosa, R.drawable.widget_ring_rosa, "#FFECF4", "#CFB4C0", "#3E162B"),
        new Theme(R.drawable.widget_bg_azul, R.drawable.widget_chip_lit_azul, R.drawable.widget_chip_azul,
                R.drawable.widget_pill_azul, R.drawable.widget_ring_azul, "#EAF2FF", "#B4C5DE", "#0E1F3A"),
        new Theme(R.drawable.widget_bg_verde, R.drawable.widget_chip_lit_verde, R.drawable.widget_chip_verde,
                R.drawable.widget_pill_verde, R.drawable.widget_ring_verde, "#E8F6E6", "#B2CDB3", "#15301A"),
        new Theme(R.drawable.widget_bg_arena, R.drawable.widget_chip_lit_arena, R.drawable.widget_chip_arena,
                R.drawable.widget_pill_arena, R.drawable.widget_ring_arena, "#FFF4D6", "#D6C69C", "#3A2C0C"),
    };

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
        if (ACTION_NEXT.equals(action) || ACTION_LANG.equals(action) || ACTION_THEME.equals(action)) {
            SharedPreferences prefs = prefs(context);
            if (ACTION_NEXT.equals(action)) {
                prefs.edit().putInt(KEY_SKIP, (prefs.getInt(KEY_SKIP, 0) + 1) % WidgetWords.WORDS.length).apply();
            } else if (ACTION_LANG.equals(action)) {
                int k = intent.getIntExtra(EXTRA_COLUMN, 1) - 1;
                prefs.edit().putInt(KEY_LANG, Math.max(0, k) % ROWS.length).apply();
            } else {
                prefs.edit().putInt(KEY_THEME, (prefs.getInt(KEY_THEME, 0) + 1) % THEMES.length).apply();
            }
            refreshAll(context);
            return;
        }
        super.onReceive(context, intent);
    }

    public static void refreshAll(Context context) {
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

    static RemoteViews render(Context context) {
        String[] word = currentWord(context);
        SharedPreferences prefs = prefs(context);
        int lit = prefs.getInt(KEY_LANG, 0) % ROWS.length;
        int theme = prefs.getInt(KEY_THEME, 0) % THEMES.length;
        Theme t = THEMES[theme];
        // El layout lo dibuja el inicio con el idioma del celu: cada texto se pone acá, en el idioma elegido.
        Context texts = AppLanguage.wrap(context);
        String[] names = texts.getResources().getStringArray(R.array.lang_names);
        int base = AppLanguage.column(context);

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_word);
        v.setInt(R.id.widget_root, "setBackgroundResource", t.bg);
        v.setTextViewText(R.id.widget_title, texts.getString(R.string.widget_title));
        v.setTextColor(R.id.widget_title, t.soft);
        v.setTextViewText(R.id.widget_word, word[base]);
        v.setTextColor(R.id.widget_word, t.ink);
        v.setInt(R.id.widget_ear_es, "setColorFilter", t.ink);
        v.setContentDescription(R.id.widget_ear_es, texts.getString(R.string.widget_listen, word[base]));

        v.setInt(R.id.widget_next, "setBackgroundResource", t.pill);
        v.setTextViewText(R.id.widget_next, texts.getString(R.string.widget_next));
        v.setTextColor(R.id.widget_next, t.onAccent);
        v.setInt(R.id.widget_palette, "setBackgroundResource", t.ring);
        v.setInt(R.id.widget_palette, "setColorFilter", t.ink);
        v.setContentDescription(R.id.widget_palette, texts.getString(R.string.widget_colors, texts.getResources().getStringArray(R.array.theme_names)[theme]));

        for (int k = 0; k < ROWS.length; k++) {
            boolean on = k == lit;
            // Los cinco que no son el idioma base, en el orden de siempre.
            int column = k < base ? k : k + 1;
            String text = word[column];
            v.setTextViewText(TAGS[k], LANG_CODES[column]);
            v.setInt(TAGS[k], "setBackgroundResource", on ? t.chipLit : t.chip);
            v.setTextColor(TAGS[k], on ? t.onAccent : t.ink);
            SpannableString shown = new SpannableString(text);
            if (on) shown.setSpan(new StyleSpan(Typeface.BOLD), 0, text.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            v.setTextViewText(WORDS[k], shown);
            v.setTextColor(WORDS[k], on ? t.ink : t.soft);
            v.setInt(EARS[k], "setColorFilter", on ? t.ink : t.soft);
            v.setContentDescription(EARS[k], texts.getString(R.string.widget_listen, text));
            String label = capital(names[column]) + ": " + text;
            v.setContentDescription(ROWS[k], on ? texts.getString(R.string.widget_highlighted, label) : label);
            v.setOnClickPendingIntent(ROWS[k], broadcast(context, ACTION_LANG, k + 1, 20 + k));
            v.setOnClickPendingIntent(EARS[k], broadcast(context, ACTION_SPEAK, column, 30 + k));
        }

        v.setOnClickPendingIntent(R.id.widget_root, openApp(context));
        v.setOnClickPendingIntent(R.id.widget_ear_es, broadcast(context, ACTION_SPEAK, base, 10));
        v.setOnClickPendingIntent(R.id.widget_next, broadcast(context, ACTION_NEXT, 0, 13));
        v.setOnClickPendingIntent(R.id.widget_palette, broadcast(context, ACTION_THEME, 0, 14));
        return v;
    }

    /** «italiano» → «Italiano», para empezar una etiqueta. */
    static String capital(String name) {
        return name.isEmpty() ? name : name.substring(0, 1).toUpperCase() + name.substring(1);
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
