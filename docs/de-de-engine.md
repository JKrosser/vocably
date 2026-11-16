# Motor alemán estándar (de-DE)

## Alcance activo

Este motor ofrece análisis, validación y explicaciones determinísticas para un inventario explícito. No valida alemán general ni considera que una entrada sin hallazgos esté completamente validada.

- Sustantivos registrados con género y plural lexicográfico explícito. Los plurales en `-e`, `-en`, `-n`, `-er`, `-s`, cero y los casos con umlaut se almacenan por lexema; no se extrapolan a palabras desconocidas.
- Artículos definidos e indefinidos en los marcos nominales registrados. Se cubren nominativo y acusativo; plural y formas `kein` se restringen a las tablas y sustantivos listados.
- Pronombres personales con lecturas nominativas y acusativas. `sie` conserva lecturas ambiguas según género/número/caso. Tratamiento formal `Sie` se registra.
- Presente indicativo en cuatro verbos débiles registrados (`lernen`, `kaufen`, `wohnen`, `spielen`) y paradigmas explícitos de `sein`, `haben`, `werden`, `gehen`, `machen`, `sprechen`.
- Concordancia artículo/sustantivo en posición inicial y tras formas finitas registradas de `haben`, `kaufen` y `machen`; concordancia de pronombre sujeto y verbo en adyacencia.
- Orden V2 en marcos declarativos con pronombre sujeto, preguntas simples V1 y preguntas W con verbo finito en segunda posición. Los otros patrones no se infieren.
- Mayúscula inicial se comprueba solo en las formas nominales registradas. Una palabra desconocida, incluso capitalizada, queda sin juzgar.

No se implementan dativo, genitivo, adjetivos, subordinadas, verbos separables, auxiliares con infinitivo, imperativo, tiempos distintos del presente, posición general de `nicht`, reglas productivas para lexemas no registrados, traducción, ejercicios ni corrección automática. Tampoco se evalúa naturalidad ni registro.

## Decisiones

- El núcleo alemán contiene lexicón cerrado, formas flexivas, reglas comunes y validadores. `regional/de-DE/` identifica la variante estándar alemana y sirve de frontera futura para datos regionales.
- Los marcos sintácticos son deliberadamente pequeños: el validador no asigna un caso basándose solo en la proximidad de palabras. Por ejemplo, `der` antes de un sustantivo femenino puede ser dativo; como el dativo no se valida, esa secuencia queda sin decidir. El orden alternativo y las cláusulas fuera de esos marcos no producen errores.
- Las formas ambiguas generan múltiples anotaciones, no una selección arbitraria. Explicar requiere que el código de problema exista realmente en el texto.
- Los contratos compartidos habilitan solo análisis, validación y explicación. Aprendizaje, traducción y corrección siguen pendientes.

## Fuentes lingüísticas

- Duden, [Flexión y entradas de sustantivos y artículos](https://www.duden.de/hilfe/grammatik): documenta artículo, lema, plural y tablas de flexión lexicalizadas; usado para almacenar plurales por lema y no derivar una regla universal.
- Duden, [Deklination](https://www.duden.de/deklination): referencia de flexión nominal, artículos y pronombres, con nominativo y acusativo.
- Duden, [Verben](https://www.duden.de/sprachwissen/fuer-lernende/wortarten-verben) y [Konjugation](https://www.duden.de/konjugation): categorías de conjugación y disponibilidad de tablas verbales. Los seis verbos irregulares se guardan como paradigmas explícitos; no se extrapolan a otros lemas.
- Leibniz-Institut für Deutsche Sprache, grammis, [Wortstellung](https://grammis.ids-mannheim.de/systematische-grammatik/748) y [Verbstellung](https://grammis.ids-mannheim.de/vggf/2289?termini=term): V2 en declarativas y preguntas W, V1 en preguntas de decisión. La implementación cubre solo marcos de prueba sencillos.
- IDS grammis, [Negation](https://grammis.ids-mannheim.de/progr%40mm/6859): diferencia `nicht` y el artículo negativo declinado `kein`. La posición de `nicht` es demasiado dependiente del foco para generalizarla aquí; `kein` solo se valida en marcos nominales explícitos.

Las fuentes fundamentan el diseño, pero no convierten los inventarios implementados en exhaustivos. Cada forma se mantiene acotada al listado de datos y las pruebas.

## Pruebas

`tests/languages/de.test.mjs` cubre lecturas positivas, errores esperables, ambigüedad de pronombres, formas fuera de cobertura, preguntas simples y explicaciones ligadas a hallazgos. Los ejemplos sirven para probar los marcos implementados; no constituyen un corpus ni un validador general.
