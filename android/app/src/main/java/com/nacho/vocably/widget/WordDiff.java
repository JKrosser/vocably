package com.nacho.vocably.widget;

import android.graphics.Color;
import android.graphics.Typeface;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.text.style.StrikethroughSpan;
import android.text.style.StyleSpan;

/**
 * Compara el texto original con el corregido, palabra por palabra, y arma un solo texto
 * con lo que sobraba tachado en rojo y lo nuevo en verde.
 */
public final class WordDiff {
    private WordDiff() {}

    static final int REMOVED = Color.parseColor("#FF8A8A");
    static final int ADDED = Color.parseColor("#B8F36B");

    /** Cuántas palabras, como mucho, se comparan (un widget muestra dos o tres renglones). */
    private static final int MAX_WORDS = 120;

    public static CharSequence render(String original, String corrected) {
        String[] a = words(original), b = words(corrected);
        SpannableStringBuilder out = new SpannableStringBuilder();
        if (a.length > MAX_WORDS || b.length > MAX_WORDS) return out.append(corrected.trim());

        // Subsecuencia común más larga.
        int[][] common = new int[a.length + 1][b.length + 1];
        for (int i = a.length - 1; i >= 0; i--) {
            for (int j = b.length - 1; j >= 0; j--) {
                common[i][j] = a[i].equals(b[j]) ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
            }
        }
        int i = 0, j = 0;
        while (i < a.length || j < b.length) {
            if (i < a.length && j < b.length && a[i].equals(b[j])) {
                add(out, a[i], 0); i++; j++;
            } else if (i < a.length && (j == b.length || common[i + 1][j] >= common[i][j + 1])) {
                add(out, a[i], -1); i++;
            } else {
                add(out, b[j], 1); j++;
            }
        }
        return out;
    }

    private static String[] words(String text) {
        String trimmed = text == null ? "" : text.trim();
        return trimmed.isEmpty() ? new String[0] : trimmed.split("\\s+");
    }

    /** kind: -1 sobraba, 0 igual, 1 nuevo. */
    private static void add(SpannableStringBuilder out, String word, int kind) {
        if (out.length() > 0) out.append(' ');
        int start = out.length();
        out.append(word);
        if (kind < 0) {
            out.setSpan(new StrikethroughSpan(), start, out.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            out.setSpan(new ForegroundColorSpan(REMOVED), start, out.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        } else if (kind > 0) {
            out.setSpan(new StyleSpan(Typeface.BOLD), start, out.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            out.setSpan(new ForegroundColorSpan(ADDED), start, out.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        }
    }
}
