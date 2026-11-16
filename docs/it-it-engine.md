# Motor italiano estándar (it-IT): fase inicial

## Diseño y límites explícitos

El motor se registra bajo la identidad `it` con la variante `it-IT`. El núcleo (`engines/it/core/`) contiene el modelo de análisis, morfología nominal y verbal, gramática, patrones sintácticos, explicaciones y validadores determinísticos. La extensión `regional/it-IT/` declara la variante y expone sus datos y validador. La interfaz sigue usando el contrato común; no hay reglas compartidas con es-AR ni con los demás motores.

El lexicón es una lista revisada y deliberadamente pequeña, no un diccionario ni una gramática exhaustiva. Cada sustantivo registrado especifica género, plural observado y clase de formación. Los patrones regulares se aplican solo a entradas registradas, incluido el cambio ortográfico `-ca → -che` en `amica → amiche`. `mano → mani` y `uomo → uomini` se almacenan como excepciones; `problema → problemi` conserva el género masculino aun con terminación `-a`. Las entradas nuevas requieren su propia revisión léxica.

Los artículos definidos se resuelven para nombres registrados con grupos iniciales cubiertos en los datos (`vocal`, inicial ordinaria, `s` + consonante, `z`, `gn`, `ps`, `pn`, `x`, `y`). Los artículos indefinidos se cubren en singular; se admite `una amica` además de `un’amica`. No hay forma de artículo indefinido plural y no se pretende validar el partitivo (`dei/degli/delle`). La concordancia nominal controla formas registradas de `rosso/rossa/rossi/rosse` y el paradigma `grande/grandi`.

El presente indicativo ofrece tres clases regulares (`-are`, `-ere`, `-ire`) y el subtipo `-isc-`, pero únicamente para los infinitivos declarados en `core/morphology.ts`. Los cinco verbos esenciales (`essere`, `avere`, `fare`, `andare`, `stare`) tienen sus seis celdas registradas explícitamente. Las lecturas homógrafas no se colapsan: `sono` mantiene primera persona singular y tercera plural.

La validación solo analiza concordancias locales conocidas: artículo + nombre registrado (con, opcionalmente, adjetivo registrado antepuesto), adjetivo registrado pospuesto y pronombre sujeto expreso + verbo registrado inmediatamente adyacente. No infiere que una palabra desconocida sea incorrecta; un resultado vacío fuera del inventario significa “sin hallazgos cubiertos”, no “texto correcto”. Explicaciones solo se entregan cuando el texto contiene el código de hallazgo. Corrección automática, traducción y aprendizaje generado siguen desactivados. La interfaz permite organizar módulos locales, pero no anuncia ejercicios guiados.

## Fuentes lingüísticas consultadas

1. Treccani, [Plurale dei nomi](https://www.treccani.it/enciclopedia/plurale-dei-nomi_%28La-grammatica-italiana%29/) y [Plurale](https://www.treccani.it/enciclopedia/plurale/): patrones nominales productivos, el cambio femenino `-ca → -che`, plurales dobles y formas excepcionales.
2. Treccani, [Articoli determinativi](https://www.treccani.it/enciclopedia/articoli-determinativi_%28La-grammatica-italiana%29/), [Articoli indeterminativi](https://www.treccani.it/enciclopedia/articoli-indeterminativi_%28La-grammatica-italiana%29/) y [Un o un’?](https://www.treccani.it/enciclopedia/un-o-un_%28La-grammatica-italiana%29/): formas por género, número e inicial; elisión; singular y ausencia de artículo indefinido plural.
3. Treccani, [Concordanza](https://www.treccani.it/enciclopedia/concordanza_%28La-grammatica-italiana%29/): concordancia de artículo y adjetivo con el nombre.
4. Zanichelli Aula di lingue, [Il presente indicativo](https://aulalingue.scuola.zanichelli.it/benvenuti/2009/10/15/il-presente-indicativo/): modelos regulares de las tres conjugaciones, formas `-isc-` y ejemplos `parlare`, `vedere`, `sentire`, `capire`, `finire`, `leggere`.
5. Università per Stranieri di Siena, [Il presente indicativo dei verbi regolari e irregolari ad alta frequenza (A1)](https://www.unistrasi.it/public/articoli/1946/Files/A1%20UD6.pdf): tablas de paradigmas regulares y formas presentes de `essere`, `avere`, `fare` y `stare`.
6. Treccani, [Paradigmi](https://www.treccani.it/enciclopedia/paradigmi_%28Enciclopedia-dell%27Italiano%29/): organización de los paradigmas, homografía de formas y observaciones sobre alomorfía/supletivismo, incluido `andare`.

Las reglas implementadas se limitan a estas fuentes y a los ejemplos incluidos en las pruebas. La pertenencia de una palabra al inventario está registrada de manera explícita; no se deduce su género por la terminación.

## Pruebas

`tests/languages/it.test.mjs` cubre formas válidas e incorrectas, masculino/femenino, singular/plural, artículos, adjetivos, las cuatro clases verbales regulares, los cinco verbos irregulares, ambigüedad `sono`, offsets, puntuación que interrumpe patrones, sugerencias, explicaciones y casos desconocidos. `tests/languages/registry.test.mjs` y `storage.test.mjs` cubren activación de capacidades, selección `it-IT`, aislamiento del espacio italiano y persistencia local de módulos y recursos.
