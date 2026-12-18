# Motor fr-FR

## Arquitectura

La identidad `fr` tiene su propio motor, con una sola variante: `fr-FR` (francés de Francia). Sigue la misma estructura que los demás: `core/` guarda el léxico, la morfología, los validadores y las explicaciones; `regional/fr-FR/` identifica el locale; `correction.ts` tiene el corrector por reglas. Análisis, validación, explicación, corrección y traducción (con Claude) están habilitados; el aprendizaje guiado vive en los cursos, no en el motor.

## Qué cubre

- **Artículos:** `le/la/l'/les` y `un/une/des`. Delante de vocal o h muda se apostrofa (`l'école`); con h aspirada no (`le hérisson`, `le haricot`). Como `l'` y `les` no muestran el género, las palabras femeninas de «Temas» que los usan están listadas en `frenchFeminine` (`articles.ts`). El Taller de artículos y la Aventura básica (respuesta con artículo) leen el género de ahí.
- **Corrector por reglas:** contracciones obligatorias (`à le` → `au`, `de les` → `des`), elisiones (`le ami` → `l'ami`, `ce est` → `c'est`, `si il` → `s'il`), negación (`no` → `ne … pas`), calcos del español (`je suis 20 ans` → `j'ai 20 ans`, `me gusta` → `j'aime`, `très beaucoup`), palabras del español mezcladas y acentos frecuentes. Lo que no está en las reglas lo revisa Claude.
- **Tiempos verbales:** presente, passé composé (con `avoir` o `être`, participio con `(e)` y `(e)s`), imparfait, futur simple, conditionnel y subjonctif présent, en seis personas, para 150 verbos (≈50 irregulares cargados forma por forma y ≈100 regulares en `-er`, `-ir` tipo finir y `-re`). Se respetan los cambios ortográficos de `-ger` y `-cer` (nous mangeons, nous commençons).
- **Fonética:** transcripción con ortografía rioplatense (bonjour → bonyur, beaucoup → boku): nasales, letras finales mudas, `ou`, `eau`, `ch`, `gn`, `j/ge`.
- **Contenido:** cursos A1–B2 (16 lecciones), test de nivel de 20 preguntas, las 695 palabras de la Aventura, las 714 palabras de «Temas» con artículo, unas 140 expresiones y la interfaz completa en francés cuando es el idioma base.

## Límites

El corrector no es un analizador sintáctico: mira palabras vecinas. No resuelve concordancia del participio con el objeto directo antepuesto ni la elección entre indicativo y subjuntivo después de cada conjunción. El género de palabras con `l'` o `les` fuera de «Temas» no se deduce.

## Fuentes

- Académie française, [Dire, ne pas dire](https://www.academie-francaise.fr/dire-ne-pas-dire): elisión, contracciones y usos frecuentes.
- Bescherelle, *La conjugaison pour tous*: paradigmas de los verbos irregulares y de los grupos regulares.
- Le Robert, [Dictionnaire en ligne](https://dictionnaire.lerobert.com/): género de los sustantivos y h aspirada.
