# Vocably

Aplicación modular de aprendizaje y herramientas de idioma con React, TypeScript y Vite.

## Identidades lingüísticas y variantes

Vocably conserva cinco identidades de idioma y seis configuraciones regionales:

| Identidad / motor | Variante(s) seleccionable(s) |
| --- | --- |
| `es-AR` — Español rioplatense | `es-AR` |
| `en` — Inglés | `en-US`, `en-GB` |
| `de` — Alemán | `de-DE` |
| `it` — Italiano | `it-IT` |
| `pt-BR` — Portugués brasileño | `pt-BR` |

Los IDs de idioma y los espacios de trabajo existentes no cambian. La variante seleccionada se guarda en `variantId` dentro de cada espacio; el inglés usa `en-US` como valor predeterminado para espacios existentes sin selección regional. Los alias, los locales previos, los módulos, los recursos y la migración `vocably.app.v1` siguen conservándose.

## Arquitectura de motores

- `src/features/languages/catalog.ts` declara las cinco identidades y las seis variantes, además de sus asociaciones.
- `src/features/languages/engines/registry.ts` registra cinco motores por identidad y resuelve variantes hacia su motor. `en-US` y `en-GB` apuntan a la misma instancia inglesa.
- `src/features/languages/engines/contract.ts` define contratos comunes con `variantId` explícito: análisis, validación, explicación gramatical, consulta de capacidades, aprendizaje, traducción y corrección.
- `src/features/languages/engines/<motor>/core/` separa puntos de extensión para lexicón, morfología, sintaxis, gramática, excepciones y validadores. Los esquemas comunes están en `engines/core/dataContracts.ts`.
- `src/features/languages/engines/<motor>/regional/<locale>/` reserva extensiones regionales independientes para esas mismas categorías. `es-AR`, `it-IT`, el núcleo inglés con tablas en-US/en-GB, `pt-BR` y `de-DE` incluyen lexicones y validadores determinísticos acotados.
- `src/features/languages/services/` sirve de límite entre la interfaz y los motores; los módulos pasan la variante seleccionada.

El motor `es-AR` ofrece análisis y validación determinísticos de alcance acotado, además de explicaciones y corrección segura. La fase nominal/verbal admite solo los lexemas, paradigmas y celdas declarados; su alcance está en [docs/es-ar-morphology.md](docs/es-ar-morphology.md). El motor `it-IT` analiza y valida un inventario acotado de sustantivos, artículos, adjetivos y presente indicativo, y explica hallazgos documentados; su alcance y fuentes están en [docs/it-it-engine.md](docs/it-it-engine.md). El inglés comparte su núcleo entre `en-US` y `en-GB`, con tablas regionales separadas para ortografía, vocabulario y el participio de `travel`; analiza y valida únicamente el inventario documentado de nombres, pronombres y marcos positivos de presente simple/continuo. El alcance y las fuentes están en [docs/en-engine.md](docs/en-engine.md). El motor `pt-BR` ofrece análisis, validación y explicaciones para un inventario declarado de nombres, pronombres, contracciones, presente y concordancia; sus fuentes y límites están en [docs/pt-br-engine.md](docs/pt-br-engine.md). Aprendizaje generado y traducción siguen `not-configured` en los cuatro; ni inglés ni portugués aplican corrección automática. Alemán ofrece análisis, validación y explicaciones para sustantivos y verbos registrados, artículos/pronombres en nominativo-acusativo y marcos acotados de orden de palabras; su alcance y fuentes están en [docs/de-de-engine.md](docs/de-de-engine.md). No se genera morfología para lexemas no registrados ni se activan dativo, traducción, aprendizaje o corrección automática.

## Incorporar una variante regional

1. Añadir su ID regional al tipo `RegionalVariantId` y declararla en el catálogo bajo la identidad de idioma existente.
2. Crear el punto de extensión `regional/<locale>/` dentro del motor de ese idioma para datos o excepciones que pertenezcan solo a la variante.
3. Asociar la variante con el mismo motor en el registro. No crear una nueva identidad ni otro espacio salvo que sea un idioma nuevo.
4. Confirmar que el selector persiste la variante y añadir pruebas de contrato y de resolución para ella.
5. Incorporar contenido únicamente con fuentes revisadas y pruebas específicas; no activar capacidades hasta que su implementación y datos estén completos.

## Verificación y desarrollo

`npm test` · `npm run build` · `npm run lint` · `npm run dev`
