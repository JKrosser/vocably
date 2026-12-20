package com.nacho.vocably.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.Toast;

import com.nacho.vocably.DictationActivity;
import com.nacho.vocably.MainActivity;
import com.nacho.vocably.R;

/**
 * Widget «Traductor y corrector» (4×2), dos páginas en un solo widget:
 *  - Traducir: la última traducción, chips de tono (Slang, Chat, Neutral, Formal), idioma y parlante.
 *  - Corregir: la última corrección (lo que sobraba tachado en rojo, lo nuevo en verde), «Copiar corregido» y «Escribir».
 * El micrófono abre una ventanita encima del inicio (DictationActivity) que escucha, resuelve y se cierra sola.
 * Android no le deja a un widget recibir deslizamientos horizontales (son del inicio), así que se cambia
 * de página con las pestañas.
 */
public class TextWidgetProvider extends AppWidgetProvider {

    static final String ACTION_PAGE = "com.nacho.vocably.textwidget.PAGE";
    static final String ACTION_TONE = "com.nacho.vocably.textwidget.TONE";
    static final String ACTION_LANG = "com.nacho.vocably.textwidget.LANG";
    static final String ACTION_SPEAK = "com.nacho.vocably.textwidget.SPEAK";
    static final String ACTION_COPY = "com.nacho.vocably.textwidget.COPY";
    static final String EXTRA_VALUE = "value";

    private static final int[] TONE_VIEWS = {R.id.tw_tone0, R.id.tw_tone1, R.id.tw_tone2, R.id.tw_tone3};
    private static final String[] LANG_NAMES = {"Español", "Inglés", "Alemán", "Italiano", "Portugués", "Francés"};
    private static final int DEFAULT_TONE = 1; // Chat

    private static final int INK = Color.parseColor("#F3F4F6");
    private static final int SOFT = Color.parseColor("#A2A7B1");
    private static final int CHIP_INK = Color.parseColor("#C9CCD2");
    private static final int ACCENT = Color.parseColor("#B8F36B");
    private static final int ON_ACCENT = Color.parseColor("#151912");

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, render(context));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        SharedPreferences prefs = TextWidgetStore.prefs(context);
        if (ACTION_SPEAK.equals(action)) {
            String lang = currentLang(prefs);
            String text = TextWidgetStore.translation(prefs, lang, TextWidgetStore.TONES[tone(prefs)]);
            int column = TextWidgetStore.langIndex(lang);
            if (text != null && column >= 0) WidgetSpeaker.speak(context, text, column, goAsync());
            return;
        }
        if (ACTION_COPY.equals(action)) {
            String corrected = prefs.getString(TextWidgetStore.KEY_CX_CORRECTED, "");
            if (corrected.isEmpty()) {
                Toast.makeText(context, R.string.tw_nothing_to_copy, Toast.LENGTH_SHORT).show();
                return;
            }
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            if (clipboard != null) {
                clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", corrected));
                Toast.makeText(context, R.string.tw_copied, Toast.LENGTH_SHORT).show();
            }
            return;
        }
        if (ACTION_PAGE.equals(action)) {
            prefs.edit().putInt(TextWidgetStore.KEY_PAGE, intent.getIntExtra(EXTRA_VALUE, 0) == 1 ? 1 : 0).apply();
            refreshAll(context);
            return;
        }
        if (ACTION_TONE.equals(action)) {
            int tone = intent.getIntExtra(EXTRA_VALUE, DEFAULT_TONE);
            prefs.edit().putInt(TextWidgetStore.KEY_TONE, Math.max(0, tone) % TextWidgetStore.TONES.length).apply();
            refreshAll(context);
            return;
        }
        if (ACTION_LANG.equals(action)) {
            int index = intent.getIntExtra(EXTRA_VALUE, 1);
            if (index >= 0 && index < TextWidgetStore.LANGS.length) {
                prefs.edit().putString(TextWidgetStore.KEY_LANG, TextWidgetStore.LANGS[index]).apply();
            }
            refreshAll(context);
            return;
        }
        super.onReceive(context, intent);
    }

    public static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, TextWidgetProvider.class));
        for (int id : ids) manager.updateAppWidget(id, render(context));
    }

    private static int tone(SharedPreferences prefs) {
        int tone = prefs.getInt(TextWidgetStore.KEY_TONE, DEFAULT_TONE);
        return tone >= 0 && tone < TextWidgetStore.TONES.length ? tone : DEFAULT_TONE;
    }

    /** Idioma al que se traduce. Antes de la primera traducción todavía no hay ninguno ("" = el que estudiás). */
    private static String currentLang(SharedPreferences prefs) {
        String lang = prefs.getString(TextWidgetStore.KEY_LANG, "");
        return TextWidgetStore.langIndex(lang) >= 0 ? lang : "";
    }

    /** El idioma que sigue al tocar el chip, salteando el del texto original. */
    static String nextLang(String current, String sourceLang) {
        int start = TextWidgetStore.langIndex(current);
        for (int step = 1; step <= TextWidgetStore.LANGS.length; step++) {
            String candidate = TextWidgetStore.LANGS[(Math.max(start, 0) + step) % TextWidgetStore.LANGS.length];
            if (!candidate.equals(sourceLang)) return candidate;
        }
        return "en";
    }

    static RemoteViews render(Context context) {
        SharedPreferences prefs = TextWidgetStore.prefs(context);
        int page = prefs.getInt(TextWidgetStore.KEY_PAGE, 0) == 1 ? 1 : 0;
        int tone = tone(prefs);
        String lang = currentLang(prefs);
        String source = prefs.getString(TextWidgetStore.KEY_SOURCE, "");
        String sourceLang = prefs.getString(TextWidgetStore.KEY_SOURCE_LANG, "es");

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_text);

        // Pestañas
        v.setInt(R.id.tw_tab_tr, "setBackgroundResource", page == 0 ? R.drawable.widget_text_tab_on : R.drawable.widget_text_tab_off);
        v.setTextColor(R.id.tw_tab_tr, page == 0 ? ACCENT : SOFT);
        v.setInt(R.id.tw_tab_cx, "setBackgroundResource", page == 1 ? R.drawable.widget_text_tab_on : R.drawable.widget_text_tab_off);
        v.setTextColor(R.id.tw_tab_cx, page == 1 ? ACCENT : SOFT);
        v.setOnClickPendingIntent(R.id.tw_tab_tr, broadcast(context, ACTION_PAGE, 0));
        v.setOnClickPendingIntent(R.id.tw_tab_cx, broadcast(context, ACTION_PAGE, 1));
        v.setDisplayedChild(R.id.tw_flipper, page);
        v.setViewVisibility(R.id.tw_lang, page == 0 ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.tw_cx_meta, page == 1 ? View.VISIBLE : View.GONE);

        // Traductor
        String result = source.isEmpty() || lang.isEmpty() ? null : TextWidgetStore.translation(prefs, lang, TextWidgetStore.TONES[tone]);
        v.setTextViewText(R.id.tw_tr_source, source.isEmpty() ? context.getString(R.string.tw_empty_source) : "«" + source + "»");
        v.setTextViewText(R.id.tw_tr_result, result != null ? result : context.getString(R.string.tw_empty_result));
        v.setTextColor(R.id.tw_tr_result, result != null ? INK : SOFT);
        for (int k = 0; k < TONE_VIEWS.length; k++) {
            boolean on = k == tone;
            v.setInt(TONE_VIEWS[k], "setBackgroundResource", on ? R.drawable.widget_text_chip_on : R.drawable.widget_text_chip);
            v.setTextColor(TONE_VIEWS[k], on ? ON_ACCENT : CHIP_INK);
            v.setOnClickPendingIntent(TONE_VIEWS[k], broadcast(context, ACTION_TONE, k));
        }
        int langIndex = TextWidgetStore.langIndex(lang);
        v.setTextViewText(R.id.tw_lang, (langIndex >= 0 ? lang.toUpperCase() : "EN") + " ›");
        String next = nextLang(lang.isEmpty() ? "es" : lang, sourceLang);
        v.setContentDescription(R.id.tw_lang, (langIndex >= 0 ? "Traducir al " + LANG_NAMES[langIndex].toLowerCase() : "Traducir al idioma que estudiás") + ". Tocá para cambiar de idioma");
        // Si la frase ya está traducida al idioma que sigue (o todavía no hay frase), cambia al instante;
        // si no, la ventanita la traduce y vuelve.
        boolean nextReady = source.isEmpty() || TextWidgetStore.translation(prefs, next, TextWidgetStore.TONES[tone]) != null;
        v.setOnClickPendingIntent(R.id.tw_lang, nextReady
                ? broadcast(context, ACTION_LANG, TextWidgetStore.langIndex(next))
                : dictation(context, 30, "traducir", next, TextWidgetStore.TONES[tone], source));
        v.setOnClickPendingIntent(R.id.tw_tr_speak, broadcast(context, ACTION_SPEAK, 0));
        v.setOnClickPendingIntent(R.id.tw_tr_mic, dictation(context, 31, "traducir", lang, TextWidgetStore.TONES[tone], null));
        v.setOnClickPendingIntent(R.id.tw_tr_body, openApp(context, 40, "traducir", source));

        // Corrector
        String original = prefs.getString(TextWidgetStore.KEY_CX_ORIGINAL, "");
        String corrected = prefs.getString(TextWidgetStore.KEY_CX_CORRECTED, "");
        if (corrected.isEmpty()) {
            v.setTextViewText(R.id.tw_cx_text, context.getString(R.string.tw_empty_correction));
            v.setTextColor(R.id.tw_cx_text, SOFT);
            v.setTextViewText(R.id.tw_cx_meta, "");
        } else {
            v.setTextViewText(R.id.tw_cx_text, WordDiff.render(original, corrected));
            v.setTextColor(R.id.tw_cx_text, INK);
            int changes = prefs.getInt(TextWidgetStore.KEY_CX_CHANGES, 0);
            int cxLang = TextWidgetStore.langIndex(prefs.getString(TextWidgetStore.KEY_CX_LANG, ""));
            String count = changes == 0 ? "Sin errores" : changes == 1 ? "1 corrección" : changes + " correcciones";
            v.setTextViewText(R.id.tw_cx_meta, cxLang >= 0 ? count + " · " + LANG_NAMES[cxLang] : count);
        }
        v.setOnClickPendingIntent(R.id.tw_cx_copy, broadcast(context, ACTION_COPY, 0));
        v.setOnClickPendingIntent(R.id.tw_cx_write, openApp(context, 41, "corregir", ""));
        v.setOnClickPendingIntent(R.id.tw_cx_mic, dictation(context, 32, "corregir", "", "", null));
        v.setOnClickPendingIntent(R.id.tw_cx_body, openApp(context, 42, "corregir", original));
        return v;
    }

    private static PendingIntent broadcast(Context context, String action, int value) {
        Intent intent = new Intent(context, TextWidgetProvider.class);
        intent.setAction(action);
        intent.putExtra(EXTRA_VALUE, value);
        // Un URI distinto por botón para que Android no mezcle los PendingIntent.
        intent.setData(Uri.parse("vocably-text-widget://" + action + "/" + value));
        return PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Abre la ventanita de dictado encima del inicio. Con texto, traduce ese texto sin escuchar. */
    private static PendingIntent dictation(Context context, int requestCode, String kind, String lang, String tone, String text) {
        Intent intent = new Intent(context, DictationActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        intent.setData(Uri.parse("vocably-text-widget://dictation/" + requestCode));
        intent.putExtra(DictationActivity.EXTRA_KIND, kind);
        intent.putExtra(DictationActivity.EXTRA_LANG, lang);
        intent.putExtra(DictationActivity.EXTRA_TONE, tone);
        if (text != null) intent.putExtra(DictationActivity.EXTRA_TEXT, text);
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Abre la app en el traductor o el corrector, con ese texto cargado (o vacío, para escribir). */
    private static PendingIntent openApp(Context context, int requestCode, String kind, String text) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.setData(Uri.parse("vocably-text-widget://open/" + requestCode));
        intent.putExtra(MainActivity.EXTRA_KIND, kind);
        intent.putExtra(MainActivity.EXTRA_TEXT, text);
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
