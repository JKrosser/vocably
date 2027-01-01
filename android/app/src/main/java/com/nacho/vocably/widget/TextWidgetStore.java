package com.nacho.vocably.widget;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * Lo que muestra el widget «Traductor y corrector»: la última traducción (con sus cuatro tonos por idioma)
 * y la última corrección. Lo guarda la ventanita de dictado cuando termina.
 */
public final class TextWidgetStore {
    private TextWidgetStore() {}

    private static final String PREFS = "vocably_text_widget";
    static final String KEY_PAGE = "page";
    static final String KEY_TONE = "tone";
    static final String KEY_LANG = "lang";
    static final String KEY_SOURCE = "source";
    static final String KEY_SOURCE_LANG = "source_lang";
    static final String KEY_TRANSLATIONS = "translations";
    static final String KEY_CX_LANG = "cx_lang";
    static final String KEY_CX_ORIGINAL = "cx_original";
    static final String KEY_CX_CORRECTED = "cx_corrected";
    static final String KEY_CX_CHANGES = "cx_changes";
    /** Idioma elegido en el chip del corrector ("" = el que estudiás). */
    static final String KEY_CX_PICK = "cx_pick";
    /** Idioma al que se está traduciendo en segundo plano, y desde cuándo. */
    static final String KEY_LOADING_LANG = "loading_lang";
    static final String KEY_LOADING_AT = "loading_at";
    /** Pasado este tiempo se da por perdida una traducción en segundo plano. */
    static final long LOADING_MAX_MS = 40000;

    /** Idiomas que el corrector sabe revisar, en el orden del chip. */
    public static final String[] REVIEW_LANGS = {"it", "en", "de", "pt", "fr"};

    /** Tonos, en el orden de los chips. */
    public static final String[] TONES = {"slang", "chat", "neutral", "formal"};
    /** Idiomas, con el mismo código corto que usa la web (miniLink.ts). El índice + 1 es la columna de WidgetSpeaker. */
    public static final String[] LANGS = {"es", "en", "de", "it", "pt", "fr"};

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    public static int langIndex(String tag) {
        for (int i = 0; i < LANGS.length; i++) if (LANGS[i].equals(tag)) return i;
        return -1;
    }

    /** Idioma al que se está traduciendo ahora mismo en segundo plano, o "". */
    static String loadingLang(SharedPreferences prefs) {
        String lang = prefs.getString(KEY_LOADING_LANG, "");
        long since = System.currentTimeMillis() - prefs.getLong(KEY_LOADING_AT, 0);
        return !lang.isEmpty() && since >= 0 && since < LOADING_MAX_MS ? lang : "";
    }

    static void setLoading(Context context, String lang) {
        prefs(context).edit().putString(KEY_LOADING_LANG, lang).putLong(KEY_LOADING_AT, System.currentTimeMillis()).apply();
    }

    static void clearLoading(Context context) {
        prefs(context).edit().remove(KEY_LOADING_LANG).remove(KEY_LOADING_AT).apply();
    }

    /** Tono elegido en los chips del widget. */
    public static String tone(Context context) {
        return TONES[Math.max(0, prefs(context).getInt(KEY_TONE, 1)) % TONES.length];
    }

    /** Idioma elegido en el chip del traductor ("" = el que estudiás). */
    public static String targetLanguage(Context context) {
        return prefs(context).getString(KEY_LANG, "");
    }

    /** Idioma elegido en el chip del corrector ("" = el que estudiás). */
    public static String reviewLanguage(Context context) {
        return prefs(context).getString(KEY_CX_PICK, "");
    }

    public static void setTargetLanguage(Context context, String lang) {
        prefs(context).edit().putString(KEY_LANG, lang).apply();
    }

    public static void setReviewLanguage(Context context, String lang) {
        prefs(context).edit().putString(KEY_CX_PICK, lang).apply();
    }

    static JSONObject translations(SharedPreferences prefs) {
        try {
            return new JSONObject(prefs.getString(KEY_TRANSLATIONS, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    /** Traducción guardada para ese idioma y tono, o null. */
    static String translation(SharedPreferences prefs, String lang, String tone) {
        JSONObject byTone = translations(prefs).optJSONObject(lang);
        if (byTone == null) return null;
        String text = byTone.optString(tone, "");
        return text.isEmpty() ? null : text;
    }

    /**
     * Guarda el resultado que manda la ventanita (el JSON de MiniResult, en miniLink.ts) y deja el widget
     * en la página que corresponde. Devuelve false si el JSON no sirve.
     */
    public static boolean save(Context context, String json) {
        try {
            JSONObject result = new JSONObject(json);
            SharedPreferences prefs = prefs(context);
            SharedPreferences.Editor edit = prefs.edit();
            String kind = result.getString("kind");
            if ("traducir".equals(kind)) {
                String source = result.getString("source").trim();
                String lang = result.getString("lang");
                JSONObject registers = result.getJSONObject("registers");
                if (source.isEmpty() || langIndex(lang) < 0) return false;
                JSONObject clean = new JSONObject();
                for (String tone : TONES) {
                    String text = registers.optString(tone, "").trim();
                    if (!text.isEmpty()) clean.put(tone, text);
                }
                if (clean.length() == 0) return false;
                // Otra frase: lo traducido antes ya no corresponde.
                JSONObject all = source.equals(prefs.getString(KEY_SOURCE, "")) ? translations(prefs) : new JSONObject();
                all.put(lang, clean);
                edit.putString(KEY_SOURCE, source)
                        .putString(KEY_SOURCE_LANG, result.optString("sourceLang", "es"))
                        .putString(KEY_LANG, lang)
                        .putString(KEY_TRANSLATIONS, all.toString())
                        .remove(KEY_LOADING_LANG)
                        .remove(KEY_LOADING_AT)
                        .putInt(KEY_PAGE, 0);
            } else if ("corregir".equals(kind)) {
                String original = result.getString("original").trim();
                String corrected = result.getString("corrected").trim();
                if (original.isEmpty() || corrected.isEmpty()) return false;
                edit.putString(KEY_CX_ORIGINAL, original)
                        .putString(KEY_CX_CORRECTED, corrected)
                        .putString(KEY_CX_LANG, result.optString("lang", ""))
                        .putInt(KEY_CX_CHANGES, Math.max(0, result.optInt("changes", 0)))
                        .putInt(KEY_PAGE, 1);
            } else {
                return false;
            }
            edit.apply();
            return true;
        } catch (JSONException e) {
            return false;
        }
    }
}
