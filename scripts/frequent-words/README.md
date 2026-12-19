# Las 1000 palabras más usadas

Genera `src/features/words/frequent-words.json`, que usa la pestaña «Top 1000» de Palabras.

1. Descargar las listas de frecuencia (OpenSubtitles 2018) en `.cache/`:
   `for l in es en de it pt_br fr; do curl -sSfL -o .cache/$l.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/$l/${l}_50k.txt; done`
2. `pip install simplemma` y `python3 lem.py`: agrupa las formas por palabra base (voy, vas, va → ir) y suma sus frecuencias.
3. `lists/<idioma>.txt` es la curaduría a mano, en orden de ranking:
   - `-palabra …` descarta (nombres propios, muletillas, insultos, contracciones, errores del lematizador);
   - `forma>palabra` apunta a una fila que ya existe (gracia>gracias);
   - `lema|es|en|de|it|pt|fr` agrega una fila con las traducciones (en `en.txt` las filas no llevan lema).
4. `python3 build.py` muestra, por idioma, si quedaron lemas sin resolver antes de llegar a 1000; `python3 cov.py <idioma>` lista los candidatos y marca con `=` los que ya tienen traducción.
5. `python3 export.py ../../src/features/words/frequent-words.json`.
