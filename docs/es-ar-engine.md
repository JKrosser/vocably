# Motor lingüístico es-AR: alcance inicial

## Fuentes primarias

1. RAE/ASALE, [Diccionario panhispánico de dudas, «voseo»](https://www.rae.es/dpd/voseo), 2.ª ed., §§ 2.1.1–2.1.2 y 2.3.1–2.4.3. Fundamenta el voseo pronominal y verbal, su aceptación rioplatense, formas de presente, subjuntivo e imperativo, y las valoraciones sobre variantes del pretérito y formas como `sos`/`sós`.
2. RAE, [Ortografía (apéndice de Ortografía del Diccionario del estudiante)](https://www.rae.es/diccionario-estudiante/docs/ortografia.pdf), § 4.6.1.1. Establece la obligatoriedad de los signos dobles de apertura y cierre de interrogación y exclamación.
3. FundéuRAE, [interrogación y exclamación: usos de los signos ortográficos](https://www.fundeu.es/recomendacion/interrogacion-y-exclamacion-usos-de-los-signos-ortograficos/). Documenta usos parentéticos de `(?)` y `(!)`, repeticiones enfáticas y combinaciones de apertura/cierre.

## Alcance implementado

- **Lexicón regional:** tabla explícita y acotada de formas documentadas (`vos`, `sos`, `podés`, `llegás`, `cantás`, `comés`, `vivís`, algunas formas de subjuntivo e imperativo). Cada entrada incluye lema y rasgos; la tabla no implica cobertura del léxico español general.
- **Morfología:** reconoce solo formas enumeradas. No deriva terminaciones ni conjuga verbos no registrados.
- La siguiente fase de morfología nominal y verbal se describe por separado en [docs/es-ar-morphology.md](es-ar-morphology.md).
- **Sintaxis y gramática:** anota construcciones acotadas del DPD con ejemplos rioplatenses y formas de subjuntivo explícitamente admitidas para Argentina. No constituye un analizador general.
- **Validación ortográfica:** informa ausencia o discordancia de signos dobles. Conserva combinaciones, repeticiones enfáticas y `(?)`/`(!)` documentados; no es un analizador completo de puntuación.
- **Validación regional:** diferencia una grafía marcada como error (`sós`), formas documentadas pero desaconsejadas en este uso (`cantastes`, `comistes`, `vivistes`) y una nota de registro/variedad (`comís` frente a la forma rioplatense culta documentada `comés`). Las dos últimas categorías no se etiquetan como errores gramaticales.
- **Explicaciones:** textos deterministas asociados a códigos que realmente aparecen en el texto. Un código desconocido o ausente no produce una explicación.
- **Corrección:** reemplaza automáticamente únicamente `sós` por `sos`, conserva capitalización y omite menciones dentro de comillas reconocidas. Las sugerencias de naturalidad o registro no se aplican. Los signos no se insertan automáticamente.
- **Ambigüedad:** `viví` puede ser imperativo voseante o pretérito de primera persona; el análisis no decide sin contexto suficiente.

## Decisiones para preservar el voseo

- `vos` y las formas rioplatenses enumeradas se reconocen como formas válidas; el motor no las corrige a tuteo.
- Se retiraron del catálogo sintáctico `vos eres` (ejemplo ecuatoriano) y `tú no podés` (ejemplo uruguayo): no se atribuyen a es-AR. Que aquí no se anoten no es una conclusión sobre su validez en otras variedades.
- Para Argentina, el DPD documenta alternancia entre formas de voseo y tuteo en presente de subjuntivo; ambas quedan sin observación en los casos probados.
- Una forma documentada con recomendación de preferencia se muestra como naturalidad/uso, no como error. Una valoración de registro se muestra como estilo/registro y no se autocorrige.

## Capacidad y límites actuales

`analysis`, `validation`, `explanation` y `correction` están habilitadas para este alcance explícito. La validación cubre reglas puntuales y formas exactas, no analizadores productivos generales de morfología, sintaxis, gramática o registro. `learning` y `translation` continúan sin configurar. No están implementados el léxico general, concordancia general, tildación general, traducción, generación morfológica ni corrección estilística amplia. Un texto sin observaciones no certifica su corrección integral.

## Pruebas de regresión

`tests/languages/es-ar.test.mjs` comprueba formas documentadas y marcadas, atribución regional, puntuación combinada/repetida/parentética, clasificación de avisos, ambigüedad de `viví`, corrección con capitalización y términos citados, explicaciones y capacidades pendientes.
