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
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.Toast;

import com.nacho.vocably.AppLanguage;
import com.nacho.vocably.DictationActivity;
import com.nacho.vocably.MainActivity;
import com.nacho.vocably.R;

/**
 * Widget «Traductor y corrector» (4×2), dos páginas en un solo widget:
 *  - Traducir: la última traducción, chips de tono (Slang, Chat, Neutral, Formal), idioma y parlante.
 *  - Corregir: la última corrección (lo que sobraba tachado en rojo, lo nuevo en verde), «Copiar corregido» y «Escribir».
 * El micrófono abre una ventanita encima del inicio (DictationActivity) que escucha, resuelve y se cierra sola.
 * Android no le deja a un widget recibir deslizamientos horizontales (son del inicio), así que se cambia
 * de página con las pestañas, y la página nueva entra deslizándose hacia el lado de su pestaña.
 */
public class TextWidgetProvider extends AppWidgetProvider {

    static final String ACTION_PAGE = "com.nacho.vocably.textwidget.PAGE";
    static final String ACTION_TONE = "com.nacho.vocably.textwidget.TONE";
    static final String ACTION_LANG = "com.nacho.vocably.textwidget.LANG";
    static final String ACTION_SPEAK = "com.nacho.vocably.textwidget.SPEAK";
    static final String ACTION_COPY = "com.nacho.vocably.textwidget.COPY";
    static final String ACTION_LANG_FETCH = "com.nacho.vocably.textwidget.LANG_FETCH";
    static final String ACTION_CX_LANG = "com.nacho.vocably.textwidget.CX_LANG";
    static final String EXTRA_VALUE = "value";

    private static final int[] TONE_VIEWS = {R.id.tw_tone0, R.id.tw_tone1, R.id.tw_tone2, R.id.tw_tone3};
    private static final int[] TONE_NAMES = {R.string.pt_tone_slang, R.string.pt_tone_chat, R.string.pt_tone_neutral, R.string.pt_tone_formal};
    private static final int DEFAULT_TONE = 1; // Chat
    /** Un poco más que lo que dura el deslizamiento entre páginas (260 ms). */
    private static final long SETTLE_MS = 450;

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
                Toast.makeText(context, AppLanguage.wrap(context).getText(R.string.tw_nothing_to_copy), Toast.LENGTH_SHORT).show();
                return;
            }
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            if (clipboard != null) {
                clipboard.setPrimaryClip(ClipData.newPlainText("Vocably", corrected));
                Toast.makeText(context, AppLanguage.wrap(context).getText(R.string.tw_copied), Toast.LENGTH_SHORT).show();
            }
            return;
        }
        if (ACTION_PAGE.equals(action)) {
            int from = prefs.getInt(TextWidgetStore.KEY_PAGE, 0) == 1 ? 1 : 0;
            int to = intent.getIntExtra(EXTRA_VALUE, 0) == 1 ? 1 : 0;
            if (from == to) return;
            prefs.edit().putInt(TextWidgetStore.KEY_PAGE, to).apply();
            refreshAll(context, from);
            // Terminada la animación, el widget queda guardado quieto: si el inicio lo vuelve a dibujar
            // (al girar el celu, al reiniciarse), no repite el deslizamiento.
            final PendingResult pending = goAsync();
            final Context app = context.getApplicationContext();
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                try {
                    refreshAll(app);
                } finally {
                    if (pending != null) pending.finish();
                }
            }, SETTLE_MS);
            return;
        }
        if (ACTION_TONE.equals(action)) {
            int tone = intent.getIntExtra(EXTRA_VALUE, DEFAULT_TONE);
            prefs.edit().putInt(TextWidgetStore.KEY_TONE, Math.max(0, tone) % TextWidgetStore.TONES.length).apply();
            refreshAll(context);
            return;
        }
        if (ACTION_LANG_FETCH.equals(action)) {
            // La frase todavía no está traducida a ese idioma: se traduce en segundo plano y el widget muestra que carga.
            int index = intent.getIntExtra(EXTRA_VALUE, -1);
            String source = prefs.getString(TextWidgetStore.KEY_SOURCE, "");
            if (index < 0 || index >= TextWidgetStore.LANGS.length || source.isEmpty()) return;
            if (!TextWidgetStore.loadingLang(prefs).isEmpty()) return; // ya hay una en camino
            String lang = TextWidgetStore.LANGS[index];
            TextWidgetStore.setLoading(context, lang);
            refreshAll(context);
            WidgetTranslator.translate(context, lang, TextWidgetStore.TONES[tone(prefs)], source, goAsync());
            return;
        }
        if (ACTION_CX_LANG.equals(action)) {
            int index = intent.getIntExtra(EXTRA_VALUE, -1);
            if (index >= 0 && index < TextWidgetStore.LANGS.length) {
                prefs.edit().putString(TextWidgetStore.KEY_CX_PICK, TextWidgetStore.LANGS[index]).apply();
            }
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
        refreshAll(context, -1);
    }

    private static void refreshAll(Context context, int from) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, TextWidgetProvider.class));
        for (int id : ids) manager.updateAppWidget(id, render(context, from));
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

    /** El widget quieto, mostrando la página guardada. */
    static RemoteViews render(Context context) {
        return render(context, -1);
    }

    /**
     * Arma el widget. `from` es la página desde la que se viene (0 o 1) cuando se acaba de tocar una pestaña:
     * entonces la página nueva entra deslizándose hacia el lado de su pestaña. Con -1 no hay animación.
     */
    static RemoteViews render(Context context, int from) {
        SharedPreferences prefs = TextWidgetStore.prefs(context);
        int page = prefs.getInt(TextWidgetStore.KEY_PAGE, 0) == 1 ? 1 : 0;

        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_text);

        // Pestañas. El layout lo dibuja el inicio con el idioma del celu: cada texto se pone desde acá.
        Context texts = AppLanguage.wrap(context);
        v.setTextViewText(R.id.tw_tab_tr, texts.getString(R.string.tw_translate));
        v.setTextViewText(R.id.tw_tab_cx, texts.getString(R.string.tw_correct));
        v.setInt(R.id.tw_tab_tr, "setBackgroundResource", page == 0 ? R.drawable.widget_text_tab_on : R.drawable.widget_text_tab_off);
        v.setTextColor(R.id.tw_tab_tr, page == 0 ? ACCENT : SOFT);
        v.setInt(R.id.tw_tab_cx, "setBackgroundResource", page == 1 ? R.drawable.widget_text_tab_on : R.drawable.widget_text_tab_off);
        v.setTextColor(R.id.tw_tab_cx, page == 1 ? ACCENT : SOFT);
        v.setOnClickPendingIntent(R.id.tw_tab_tr, broadcast(context, ACTION_PAGE, 0));
        v.setOnClickPendingIntent(R.id.tw_tab_cx, broadcast(context, ACTION_PAGE, 1));
        if (page == 0) bindTranslatorLang(context, v, prefs);
        else bindCorrectorLang(context, v, prefs);

        // Quieto, la página va en tw_static. Recién tocada una pestaña, va en el contenedor que anima hacia ese
        // lado: «Corregir» está a la derecha y entra desde la derecha; «Traducir», desde la izquierda.
        boolean moving = from >= 0 && from != page;
        int mover = page == 1 ? R.id.tw_flip_right : R.id.tw_flip_left;
        for (int id : new int[] {R.id.tw_static, R.id.tw_flip_right, R.id.tw_flip_left}) {
            boolean used = moving ? id == mover : id == R.id.tw_static;
            v.removeAllViews(id);
            v.setViewVisibility(id, used ? View.VISIBLE : View.GONE);
        }
        if (moving) {
            v.addView(mover, page(context, prefs, from));
            v.addView(mover, page(context, prefs, page));
            // Primero la página que sale, sin animar; después la que entra, y ahí el contenedor desliza las dos.
            v.setDisplayedChild(mover, 0);
            v.setDisplayedChild(mover, 1);
        } else {
            v.addView(R.id.tw_static, page(context, prefs, page));
        }
        return v;
    }

    private static RemoteViews page(Context context, SharedPreferences prefs, int page) {
        return page == 1 ? correctorPage(context, prefs) : translatorPage(context, prefs);
    }

    /** Chip de idioma en la página Traducir: a qué idioma se traduce. */
    private static void bindTranslatorLang(Context context, RemoteViews v, SharedPreferences prefs) {
        int tone = tone(prefs);
        String loading = TextWidgetStore.loadingLang(prefs);
        String lang = loading.isEmpty() ? currentLang(prefs) : loading;
        String source = prefs.getString(TextWidgetStore.KEY_SOURCE, "");
        String sourceLang = prefs.getString(TextWidgetStore.KEY_SOURCE_LANG, "es");
        int langIndex = TextWidgetStore.langIndex(lang);
        Context texts = AppLanguage.wrap(context);
        v.setTextViewText(R.id.tw_lang, (langIndex >= 0 ? lang.toUpperCase() : "EN") + " ›");
        String next = nextLang(lang.isEmpty() ? "es" : lang, sourceLang);
        v.setContentDescription(R.id.tw_lang, langIndex >= 0 ? texts.getString(R.string.tw_to_lang, languageName(texts, langIndex)) : texts.getString(R.string.tw_to_studied));
        // Si la frase ya está traducida al idioma que sigue (o todavía no hay frase), cambia al instante;
        // si no, se traduce en segundo plano y el widget muestra que está cargando.
        boolean nextReady = source.isEmpty() || TextWidgetStore.translation(prefs, next, TextWidgetStore.TONES[tone]) != null;
        v.setOnClickPendingIntent(R.id.tw_lang, broadcast(context, nextReady ? ACTION_LANG : ACTION_LANG_FETCH, TextWidgetStore.langIndex(next)));
    }

    /** Idioma en el que se dicta y corrige: el elegido en el chip, o el de la última corrección. "" = el que estudiás. */
    private static String correctorLang(SharedPreferences prefs) {
        String pick = prefs.getString(TextWidgetStore.KEY_CX_PICK, "");
        return java.util.Arrays.asList(TextWidgetStore.REVIEW_LANGS).contains(pick) ? pick : "";
    }

    static String nextReviewLang(String current) {
        int at = java.util.Arrays.asList(TextWidgetStore.REVIEW_LANGS).indexOf(current);
        return TextWidgetStore.REVIEW_LANGS[(at + 1) % TextWidgetStore.REVIEW_LANGS.length];
    }

    /** Chip de idioma en la página Corregir: en qué idioma vas a hablar. */
    private static void bindCorrectorLang(Context context, RemoteViews v, SharedPreferences prefs) {
        String pick = correctorLang(prefs);
        // Sin elegir todavía, se muestra el de la última corrección (el que estudiás en la app).
        String shown = pick.isEmpty() ? prefs.getString(TextWidgetStore.KEY_CX_LANG, "") : pick;
        int index = TextWidgetStore.langIndex(shown);
        Context texts = AppLanguage.wrap(context);
        v.setTextViewText(R.id.tw_lang, (index >= 0 ? shown.toUpperCase() : texts.getString(R.string.tw_lang_empty)) + " ›");
        v.setContentDescription(R.id.tw_lang, index >= 0 ? texts.getString(R.string.tw_review_lang, languageName(texts, index)) : texts.getString(R.string.tw_review_studied));
        String next = index >= 0 ? nextReviewLang(shown) : TextWidgetStore.REVIEW_LANGS[0];
        v.setOnClickPendingIntent(R.id.tw_lang, broadcast(context, ACTION_CX_LANG, TextWidgetStore.langIndex(next)));
    }

    /** Nombre del idioma como va en medio de una frase («italiano»). */
    private static String languageName(Context texts, int index) {
        return texts.getResources().getStringArray(R.array.lang_names)[index];
    }

    private static RemoteViews translatorPage(Context context, SharedPreferences prefs) {
        int tone = tone(prefs);
        String lang = currentLang(prefs);
        String source = prefs.getString(TextWidgetStore.KEY_SOURCE, "");
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_text_tr);
        Context texts = AppLanguage.wrap(context);
        v.setContentDescription(R.id.tw_tr_speak, texts.getString(R.string.tw_speak));
        v.setContentDescription(R.id.tw_tr_mic, texts.getString(R.string.tw_mic_translate));
        boolean loading = !TextWidgetStore.loadingLang(prefs).isEmpty();
        String result = source.isEmpty() || lang.isEmpty() ? null : TextWidgetStore.translation(prefs, lang, TextWidgetStore.TONES[tone]);
        v.setTextViewText(R.id.tw_tr_source, source.isEmpty() ? texts.getString(R.string.tw_empty_source) : "«" + source + "»");
        // Mientras se traduce a otro idioma queda la traducción anterior, atenuada, con el indicador de carga al lado.
        v.setTextViewText(R.id.tw_tr_result, result != null ? result : texts.getString(loading ? R.string.tw_loading : R.string.tw_empty_result));
        v.setTextColor(R.id.tw_tr_result, result != null && !loading ? INK : SOFT);
        v.setViewVisibility(R.id.tw_tr_loading, loading ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.tw_tr_speak, loading ? View.GONE : View.VISIBLE);
        for (int k = 0; k < TONE_VIEWS.length; k++) {
            boolean on = k == tone;
            v.setTextViewText(TONE_VIEWS[k], texts.getString(TONE_NAMES[k]));
            v.setInt(TONE_VIEWS[k], "setBackgroundResource", on ? R.drawable.widget_text_chip_on : R.drawable.widget_text_chip);
            v.setTextColor(TONE_VIEWS[k], on ? ON_ACCENT : CHIP_INK);
            v.setOnClickPendingIntent(TONE_VIEWS[k], broadcast(context, ACTION_TONE, k));
        }
        v.setOnClickPendingIntent(R.id.tw_tr_speak, broadcast(context, ACTION_SPEAK, 0));
        v.setOnClickPendingIntent(R.id.tw_tr_mic, dictation(context, 31, "traducir", lang, TextWidgetStore.TONES[tone], null));
        v.setOnClickPendingIntent(R.id.tw_tr_body, openApp(context, 40, "traducir", source));
        return v;
    }

    private static RemoteViews correctorPage(Context context, SharedPreferences prefs) {
        String original = prefs.getString(TextWidgetStore.KEY_CX_ORIGINAL, "");
        String corrected = prefs.getString(TextWidgetStore.KEY_CX_CORRECTED, "");
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_text_cx);
        Context texts = AppLanguage.wrap(context);
        v.setTextViewText(R.id.tw_cx_copy, texts.getString(R.string.tw_copy));
        v.setTextViewText(R.id.tw_cx_write, texts.getString(R.string.tw_write));
        v.setContentDescription(R.id.tw_cx_mic, texts.getString(R.string.tw_mic_correct));
        if (corrected.isEmpty()) {
            v.setTextViewText(R.id.tw_cx_label, texts.getString(R.string.tw_last_correction));
            v.setTextViewText(R.id.tw_cx_text, texts.getString(R.string.tw_empty_correction));
            v.setTextColor(R.id.tw_cx_text, SOFT);
        } else {
            v.setTextViewText(R.id.tw_cx_text, WordDiff.render(original, corrected));
            v.setTextColor(R.id.tw_cx_text, INK);
            int changes = prefs.getInt(TextWidgetStore.KEY_CX_CHANGES, 0);
            int cxLang = TextWidgetStore.langIndex(prefs.getString(TextWidgetStore.KEY_CX_LANG, ""));
            String count = changes == 0 ? texts.getString(R.string.pt_no_errors)
                    : texts.getResources().getQuantityString(R.plurals.tw_corrections, changes, changes);
            v.setTextViewText(R.id.tw_cx_label, cxLang >= 0 ? count + " · " + WordWidgetProvider.capital(languageName(texts, cxLang)) : count);
        }
        v.setOnClickPendingIntent(R.id.tw_cx_copy, broadcast(context, ACTION_COPY, 0));
        v.setOnClickPendingIntent(R.id.tw_cx_write, openApp(context, 41, "corregir", ""));
        v.setOnClickPendingIntent(R.id.tw_cx_mic, dictation(context, 32, "corregir", correctorLang(prefs), "", null));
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
