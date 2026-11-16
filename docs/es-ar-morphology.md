# Morfología es-AR: primera fase

## Decisiones de modelo

- Un lexema nominal registra lema, género gramatical, formas reconocidas y una estrategia de plural explícita. Los patrones regulares solo se aplican a lexemas declarados en el inventario; no se infiere el plural de cualquier palabra desconocida.
- Las excepciones nominales guardan la forma plural completa y su nota léxica. No se intenta reconstruir alternancias ortográficas o cambios de acento mediante heurísticas generales.
- Un lexema verbal regular declara infinitivo, raíz y conjugación (`-ar`, `-er`, `-ir`). El paradigma define desinencias por celda; la celda lleva persona, número, modo, tiempo y tratamiento.
- El presente de indicativo distingue la forma voseante y la tuteante de segunda persona singular. Otras celdas con forma compartida se marcan `shared`.
- Las formas irregulares de `ser` y `poder` se toman de las entradas existentes del lexicón voseante. Se conservan como excepciones léxicas exactas; el motor no deriva las restantes celdas de esos verbos.
- Los tipos permiten describir otros modos y tiempos, pero esta fase solo implementa presente de indicativo para tres lexemas regulares. Las celdas no cubiertas y los lemas no registrados devuelven `undefined`.

## Alcance de datos implementado

Nominales: `casa/casas` (femenino, patrón declarado vocal + `s`), `papel/papeles` (masculino, patrón declarado consonante + `es`) y la excepción `régimen/regímenes` (masculino, forma plural registrada completa).

Verbos regulares: `cantar`, `comer` y `vivir`; presente de indicativo para primera, segunda y tercera persona singular, y primera y tercera plural. En segunda singular se puede solicitar tratamiento voseante o tuteante. Otros verbos, personas, modos y tiempos no están cubiertos. El inventario no es exhaustivo.

`ser → sos` y `poder → podés` se conservan como celdas voseantes irregulares exactas, enlazadas a los registros previos. El generador regular no los acepta.

## Fuentes

1. RAE/ASALE, [Diccionario panhispánico de dudas, «voseo»](https://www.rae.es/dpd/voseo), §§ 2.3.1–2.3.2. Distingue las formas voseantes de presente (`cantás`, `comés`, `vivís`) y documenta las formas particulares y excepciones `sos` y `podés`.
2. RAE/ASALE, [Conjugación verbal del Diccionario del estudiante](https://www.rae.es/diccionario-estudiante/docs/conjugaciones-verbales.pdf), modelos `amar`, `temer` y `partir`. Presenta los paradigmas regulares de las tres conjugaciones y señala explícitamente las formas rioplatenses admitidas junto a las formas de tuteo. Esta implementación se limita al presente de indicativo de lexemas declarados.
3. RAE/ASALE, *El buen uso del español*, secciones «Formación del plural. Palabras acabadas en vocal» y «El plural de las palabras acabadas en consonante», pp. 156–159. Sirve como referencia general para los dos patrones regulares declarados.
4. FundéuRAE, [«régimen» y «regímenes»](https://www.fundeu.es/recomendacion/regimen-y-regimenes-noregimenes-ni-regimenes-1389/). Documenta la forma plural excepcional y el desplazamiento del acento.

## Separación y límites

Los paradigmas regulares, los lexemas que pueden usarlos y las excepciones se almacenan por separado. No hay generador para subjuntivo, imperativo, pretéritos, futuro, formas compuestas, verbos con alternancias de raíz ni lexemas ajenos al inventario. El análisis es de formas enumeradas/generadas por estos registros; no hace desambiguación sintáctica ni determina el género o número de nombres desconocidos.

Las pruebas independientes están en `tests/languages/es-ar-morphology.test.mjs`; cubren ambos patrones de plural, la excepción de acento, la distinción voseo/tuteo en las tres conjugaciones, formas comunes y solicitudes fuera de cobertura.
