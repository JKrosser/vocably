package com.nacho.vocably;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;

import com.nacho.vocably.widget.TextWidgetStore;

import java.util.Locale;

/**
 * Idioma de los textos nativos (ventanita, botón flotante y widgets): el idioma base que la persona eligió en la
 * web, no el del celu. La web lo manda con VocablyMini.setLanguage (src/features/assist/assistBridge.ts) y queda
 * guardado acá. Hasta que lo mande se usa el del celu si es uno de los seis, y si no, español.
 *
 * Los carteles que dibuja Android (menú de texto seleccionado, Ajustes, lista de widgets) siguen al idioma del celu.
 */
public final class AppLanguage {
    private AppLanguage() {}

    private static final String PREFS = "vocably_language";
    private static final String KEY = "base";

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** Código corto: es, en, de, it, pt o fr. */
    public static String get(Context context) {
        String saved = prefs(context).getString(KEY, "");
        if (TextWidgetStore.langIndex(saved) >= 0) return saved;
        String phone = Locale.getDefault().getLanguage();
        return TextWidgetStore.langIndex(phone) >= 0 ? phone : "es";
    }

    /** Columna de ese idioma en WidgetWords, LANGS y lang_names. */
    public static int column(Context context) {
        return TextWidgetStore.langIndex(get(context));
    }

    /** Guarda el idioma base que manda la web («es-AR», «pt-BR», «de»…). Devuelve true si cambió. */
    public static boolean set(Context context, String tag) {
        if (tag == null) return false;
        String lang = tag.split("[-_]", 2)[0].toLowerCase(Locale.ROOT);
        if (TextWidgetStore.langIndex(lang) < 0 || lang.equals(prefs(context).getString(KEY, ""))) return false;
        prefs(context).edit().putString(KEY, lang).apply();
        return true;
    }

    /** Lo único que se pisa es el idioma: el tamaño de letra y el resto siguen siendo los del celu. */
    static Configuration override(Context context) {
        Configuration config = new Configuration();
        config.fontScale = 0;
        config.setLocale(new Locale(get(context)));
        return config;
    }

    /** El mismo contexto, con los textos (R.string…) en el idioma elegido. */
    public static Context wrap(Context context) {
        return context.createConfigurationContext(override(context));
    }
}
