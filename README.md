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
- `src/features/languages/engines/<motor>/regional/<locale>/` reserva extensiones regionales independientes para esas mismas categorías. Las carpetas regionales están vacías de datos lingüísticos por ahora.
- `src/features/languages/services/` sirve de límite entre la interfaz y los motores; los módulos pasan la variante seleccionada.

Las capacidades permanecen en `false` y las operaciones devuelven `not-configured`. Los esquemas y carpetas son estructuras vacías: no contienen reglas, conjugaciones, excepciones ni resultados de muestra.

## Incorporar una variante regional

1. Añadir su ID regional al tipo `RegionalVariantId` y declararla en el catálogo bajo la identidad de idioma existente.
2. Crear el punto de extensión `regional/<locale>/` dentro del motor de ese idioma para datos o excepciones que pertenezcan solo a la variante.
3. Asociar la variante con el mismo motor en el registro. No crear una nueva identidad ni otro espacio salvo que sea un idioma nuevo.
4. Confirmar que el selector persiste la variante y añadir pruebas de contrato y de resolución para ella.
5. Incorporar contenido únicamente con fuentes revisadas y pruebas específicas; no activar capacidades hasta que su implementación y datos estén completos.

## Verificación y desarrollo

`npm test` · `npm run build` · `npm run lint` · `npm run dev`
