# Auditoría integral de producto — Vocably

**Fecha:** 2026-11-16

**Referencia revisada:** `33d9bf5` (`feat(de-DE): add bounded German engine`)

**Alcance:** auditoría de solo lectura del código funcional; se crearon únicamente este informe y el roadmap relacionado.

## 1. Resumen ejecutivo

Vocably tiene una base frontend coherente y cinco espacios de idioma aislados dentro de un único estado local. Los cinco motores están registrados y el selector regional inglés resuelve en-US y en-GB al mismo motor. El corrector ya presenta resultados determinísticos de los motores con explicación y advierte que la cobertura es limitada.

La aplicación todavía funciona principalmente como organizador de espacios y herramientas lingüísticas de prueba, no como producto de aprendizaje: los módulos solo guardan un título y una fecha; no hay niveles, currículo, lecciones, ejercicios, intentos, progreso ni recuperación de errores. El traductor no está implementado para ningún idioma y lo declara deshabilitado. La biblioteca sí permite guardar y buscar enlaces locales, pero no ofrece edición ni eliminación.

No existe backend, cuenta de usuario, IndexedDB, service worker ni manifiesto PWA. La persistencia es `localStorage` y se comparte en una clave por versión (`vocably.app.v2`), con arrays separados por espacio. Un defecto visible es que la cabecera muestra “Guardado localmente” de forma permanente aunque el almacenamiento puede fallar silenciosamente.

## 2. Estructura y arquitectura observadas

- **Frontend:** React + TypeScript, servido y compilado con Vite. `src/main.tsx` monta `App`; `src/App.tsx` mantiene el estado de toda la aplicación.
- **Navegación:** `src/app/navigation.ts` describe cinco vistas. `App` cambia una variable React en memoria; no hay router, URL por pantalla, historial de navegación ni rutas profundas. Recargar abre el dashboard.
- **Componentes/vistas:** `Sidebar`, `Dashboard`, `LearningView`, `TranslatorView`, `CorrectorView`, `LibraryView` y `LanguageSettings`. No se encontró un sistema de formularios, componente de error global ni capa de diseño por paquetes; los estilos se reparten entre `App.css` y `styles/design-system.css`.
- **Estado y persistencia:** `App` conserva en React el idioma activo, cinco workspaces, variante, alias, módulos y recursos. `storage.ts` normaliza datos, conserva migración v1 y guarda el estado serializado completo en `localStorage`. No se guarda el borrador del traductor/corrector ni una sesión de aprendizaje.
- **IndexedDB / Service Worker / PWA:** no aparecen en `src/`, `public/`, `index.html`, `vite.config.ts` ni en las dependencias. `index.html` tiene viewport, tema y descripción; eso no basta para instalar ni para garantizar funcionamiento offline. El código no lee archivos audiovisuales ni requiere Vinarello.
- **Backend:** no hay servidor de producto ni API remota. Los servicios de aprendizaje, traducción y corrección solo enrutan llamadas al contrato local de motores.
- **Errores:** la lectura y escritura de storage capturan excepciones, pero storage no informa de la causa a la interfaz. Traductor no usa `try/finally`; una excepción puede dejar `busy` activado. Corrector sí libera `busy` en `finally`, pero una excepción no muestra un estado de error al usuario. No se encontró `ErrorBoundary`.
- **Dependencias/scripts:** React, React DOM, Vite, TypeScript y oxlint. Scripts disponibles: `dev`, `build`, `lint`, `preview`, `test`. No hay dependencias de pruebas de UI ni herramientas de navegador automatizado.

## 3. Estado real de los módulos

| Módulo | Implementado y comprobado | Parcial / límite | Pendiente |
| --- | --- | --- | --- |
| Inicio / espacios | Muestra cinco workspaces, variantes, cantidades de módulos/recursos y accesos rápidos; permite cambiar el idioma activo. | Las tarjetas y el estado son locales y agregados; la acción “Continuar” lleva a Aprendizaje. | Onboarding, objetivos, nivel, actividad reciente, progreso real y estados de guardado fiables. La descripción “asígnale un nombre” no está respaldada por un editor de alias. |
| Aprendizaje | Crea y persiste un módulo con título, idioma e instante de creación. Presenta explícitamente que no inventa lecciones. | La preparación del motor queda inactiva porque `learning` es falso en los cinco motores; solo se organiza una lista de temas. | Lecciones, contenido, vocabulario, gramática, ejercicios, evaluación, explicaciones por respuesta, repetición de errores, progreso y reanudación. |
| Traductor | Permite seleccionar espacios de origen/destino y escribir texto. La variante del workspace seleccionado se envía al servicio. | El botón está deshabilitado en todos los destinos y no produce traducciones ficticias. El texto de entrada no se persiste. | Proveedor/modelo de traducción real, estado de error, límites/privacidad y prueba de resultados. |
| Corrector | El servicio valida con el motor de la identidad activa; presenta hallazgos y explicaciones. Solo es-AR ofrece corrección automática segura; los otros cuatro no cambian el texto. | Los cinco validadores tienen cobertura documentada y acotada. El estado vacío dice que no hubo problemas cubiertos, no que el texto completo sea correcto. Excepciones de validación no tienen tratamiento visible. | Mejor visualización de cada hallazgo (posición, severidad y explicación separada), historial opcional y estados de error accesibles. No ampliar reglas durante el siguiente paso de producto. |
| Biblioteca | Añade enlaces HTTP/HTTPS con título, guarda fecha/idioma, filtra por título o URL y abre referencias en pestaña nueva. Persistencia por workspace probada. | Solo guarda enlaces, no archivos, palabras ni notas. No hay editar, borrar, etiquetas ni confirmación. | Operaciones CRUD completas, notas/elementos de vocabulario y exportación/recuperación de datos. |
| Configuración de idioma | Conserva selección regional y expone capacidades declaradas por los motores; Inglés permite seleccionar en-US/en-GB. | Alias/renombrado no se edita aunque alguna copia del dashboard lo sugiere. El selector solo está en Configuración. | Onboarding de idioma y nivel. |

### Implementación, parcialidad y ausencias

| Capacidad | Estado | Evidencia |
| --- | --- | --- |
| Navegación entre cinco vistas | Implementada en sesión | `src/App.tsx`, `src/app/navigation.ts`; el estado activo no se refleja en URL. |
| Cinco workspaces y seis locales | Implementada | `catalog.ts`, `storage.ts`, `registry.ts`; pruebas de catálogo, variantes y persistencia. |
| Instancia inglés compartida en-US/en-GB | Implementada | `registry.ts`; `tests/languages/registry.test.mjs`. |
| Aislamiento de módulos/recursos | Implementado dentro del documento local | `storage.ts`; pruebas de almacenamiento por idioma. No hay seguridad de servidor porque no hay backend. |
| Análisis/validación/explicación de cinco motores | Implementado con alcance lexical/gramatical acotado | Tests por motor y documentación específica. |
| Corrección automática | Parcial, solo es-AR | Capacidad `correction` activa solo en motor `es-AR`; no se anuncia como automática en los demás. |
| Aprendizaje | Pendiente como experiencia | Todos los motores declaran `learning: false`; `LearningModule` no tiene contenido/estado de ejercicios. |
| Traducción | Pendiente | Todos declaran `translation: false`; el servicio devuelve `not-configured`. |
| Guardado offline instalable / PWA | Pendiente | Sin manifest, service worker o IndexedDB. `localStorage` conserva datos una vez cargada la página, no ofrece por sí solo shell offline. |
| Backend, sincronización y cuentas | Ausentes | No hay API ni infraestructura de servidor en el repositorio inspeccionado. |

## 4. Auditoría de motores y corrector

- Catálogo: identidades `es-AR`, `en`, `de`, `it`, `pt-BR`; variantes `es-AR`, `en-US`, `en-GB`, `de-DE`, `it-IT`, `pt-BR`.
- Registro: una instancia por identidad; las dos variantes inglesas comparten la instancia `en` y su núcleo. Los datos regionales se consultan en función de `variantId`.
- Capacidades efectivamente habilitadas: análisis, validación y explicación en las cinco identidades; corrección automática solamente en `es-AR`; aprendizaje y traducción en ninguna.
- Corrector: usa `engine.validate` y solicita explicaciones para los códigos hallados. Para cero hallazgos indica expresamente que el resultado solo cubre las reglas disponibles. En `es-AR`, `correctText` comunica cambios de corrección segura.
- Fuera de cobertura: los motores mantienen inventarios finitos; resultados vacíos no deben interpretarse como una revisión completa. La interfaz lo expresa en resultados del corrector y no habilita funciones no implementadas.
- Aislamiento: las pruebas verifican persistencia separada por workspace. El storage es una sola clave JSON de origen local, no bases de datos físicamente independientes.
- No se modificó ni se amplió ningún motor durante esta auditoría.

## 5. Problemas encontrados con evidencia

### P0 — La aplicación aún no ofrece el ciclo mínimo de aprendizaje

`LearningModule` solo contiene `id`, `languageId`, `title` y `createdAt` (`src/features/languages/types.ts`). `LearningView` permite crear el título y muestra “Sin contenido lingüístico todavía”; `learning` es falso en cada motor. El usuario no puede estudiar, practicar, recibir evaluación, repetir errores ni registrar progreso. Esto es un bloqueo de producto para el objetivo de aplicación de aprendizaje.

### P0 — La confirmación de persistencia puede ser falsa

`App` renderiza el texto estático “Guardado localmente”. `saveAppData` captura y descarta errores de `localStorage` (`src/features/languages/storage.ts`). Si el almacenamiento está deshabilitado o lleno, los cambios pueden perderse sin que la etiqueta cambie. Debe existir un estado de guardado observado (guardando/guardado/error) antes de confiar datos de aprendizaje.

### P1 — Error de traductor puede quedar sin feedback

`TranslatorView.submit` pone `busy` en `true`, espera `translateText` y solo luego lo restaura; no tiene `try/finally` ni catch. Hoy los destinos están desactivados, pero al conectar una implementación una excepción de red/API puede dejar la acción ocupada y el usuario sin explicación.

### P1 — Errores del corrector no se presentan como estado de error

`CorrectorView.submit` libera `busy` en `finally`, pero no captura la excepción para mostrar un mensaje; el click descarta la promesa con `void submit()`. Un fallo del servicio produciría rechazo no atendido en consola en vez de un resultado recuperable.

### P1 — Copia promete una personalización inexistente

`Dashboard` dice “asígnale un nombre”, pero `LanguageSettings` solo permite la variante; no hay control para cambiar alias. El modelo `alias` sí se conserva al migrar datos antiguos, pero la UI no lo administra.

### P2 — Perfil y navegación tienen controles aparentes sin acción

`App` muestra un botón “Espacio personal” sin `onClick`. `Sidebar` presenta `···` como `<span>` en el perfil, no es botón. No se evidencia qué acción debería tener; ocultarlos o implementarlos requiere decisión de producto.

### P2 — Estado de almacenamiento repetido sin indicar persistencia real de borradores

Los textos del traductor y corrector se mantienen solo en estado de componente; cambiar de vista o recargar los pierde. No hay aviso de borrador temporal ni historial, lo que puede sorprender al usuario.

### P2 — Responsive previsto en CSS, no verificado en viewports automatizados

`styles/design-system.css` incluye puntos de quiebre en 1180 px y 760 px; en móvil reduce la barra lateral a 64 px, oculta texto, cambia tarjetas a columnas y apila paneles. Se cargó el dashboard en un navegador y se comprobó que expone los cinco idiomas en el árbol de accesibilidad; no se automatizó cambio de viewport ni se midió desbordamiento/teclado en móvil. Debe verificarse en una tarea de UI con tamaños y contenido representativos.

## 6. Experiencia de aprendizaje: recorrido objetivo frente al estado actual

| Paso del estudiante | Estado actual | Trabajo requerido |
| --- | --- | --- |
| Elegir idioma/variante | Elegible en sidebar; variante en configuración | Mantener selección, explicar variante de forma clara y registrar idioma de estudio desde onboarding. |
| Definir nivel | No existe | Elegir nivel inicial/autoidentificado y permitir cambiarlo. Definir alcance con el usuario; no inferir competencia a partir de una prueba no validada. |
| Abrir contenido organizado | Solo categorías/módulos vacíos | Currículo por nivel/unidad/lección con contenido editorial revisado y fuente/proveniencia. |
| Aprender vocabulario y gramática | No hay tarjetas, lecciones o notas lingüísticas de usuario | Diseñar unidades cortas con objetivos y ejemplos fuente-revisados. |
| Resolver ejercicios | No existe modelo ni interfaz | Empezar con formatos determinísticos (recuerdo, opción múltiple, respuesta escrita con respuesta aceptada delimitada). |
| Recibir corrección y explicación | Solo corrector de texto acotado; no hay feedback por ejercicio | Cada ejercicio debe incluir respuesta esperada, política de variantes aceptadas y explicación aprobada. |
| Repetir respuestas incorrectas | No se registran intentos | Guardar intento, respuesta, evaluación y cola de revisión; no recalcular acierto sin conservar reglas de la actividad. |
| Registrar progreso | Dashboard cuenta módulos/enlaces | Progreso por unidad/actividad, fecha de última actividad y estado de lección completada. |
| Retomar sesión | Solo persiste el listado de módulos/recursos | Persistir unidad y actividad actuales y reanudar sin perder respuesta en curso, si se decide ese nivel de granularidad. |

## 7. UX, diseño y accesibilidad

**Fortalezas observadas:** hay jerarquía consistente con sidebar, encabezado, título, tarjetas y paneles; los controles de formulario usan etiquetas o texto asociado; existe estilo global `:focus-visible`; vacíos de biblioteca y aprendizaje explican el estado; botones inactivos del traductor representan capacidad pendiente en vez de fabricar contenido; la interfaz se adapta por CSS a anchuras pequeñas.

**Recomendaciones, no defectos visuales medidos:**

- Primera utilización: sustituir el dashboard de conteos por una entrada guiada de idioma + variante + nivel + objetivo y una acción “Empezar primera lección”.
- Navegación: reflejar vista en URL/historial para enlaces y recuperación tras recargar; en móvil, añadir nombres visibles o tooltip a iconos de la barra y comprobar navegación con lector/teclado.
- Accesibilidad: revisar foco y retorno del modal, Escape, orden de tabulación, anuncios de éxito/error mediante `role=status`/`alert`, contraste y tamaños de texto pequeños. El foco visible global es positivo, pero no equivale a auditoría WCAG.
- Consistencia: el copy mezcla voseo rioplatense (“Elegí”, “Guardá”) con formas neutras (“Escribe”, “Organiza”); definir una voz de interfaz y aplicarla.
- Claridad: revisar “Sin reglas precargadas” en sidebar, pues existen motores con reglas determinísticas documentadas; distinguir “sin contenido de aprendizaje” de “sin reglas lingüísticas”.
- Acciones: quitar controles decorativos que parezcan clicables o definir su destino; ofrecer edición/eliminación donde el usuario crea que gestiona contenido.
- Resiliencia: presentar estados de carga, éxito, error y offline de forma observable; no usar un texto estático de guardado.

## 8. Calidad y verificaciones

Comprobaciones ejecutadas desde la raíz de Vocably:

- `npm test`: **65 pruebas aprobadas, 0 fallidas**. La suite cubre motores, contratos, catálogo/variantes y almacenamiento; son pruebas de lógica/unidad e integración de storage, no pruebas de React ni e2e.
- `npm run build`: **aprobado** (`tsc -b` y Vite producción).
- `npm run lint`: **aprobado** con `oxlint`.
- `git diff --check`: **aprobado**.
- Smoke visual: servidor Vite local cargó `Vocably — tu espacio de idiomas`; el árbol de accesibilidad expuso navegación y las cinco tarjetas de idioma. No se recorrieron todos los controles por UI ni se inspeccionó consola del navegador.
- Responsive: inspección estática de CSS, puntos de quiebre 1180/760 px. No hubo ejecución automatizada a 320/375/768/1024 px.
- Seguridad de alcance: revisión de status/diff inicial limpia, sin cambios en código. No se instalaron dependencias ni se cambiaron motores.

## 9. Riesgos técnicos

1. **Datos locales frágiles:** `localStorage` limita volumen, puede fallar y no sincroniza entre dispositivos. Adecuado para metadata MVP; no ideal para cientos de intentos/medios.
2. **Esquema monolítico/versionado manual:** una clave JSON concentra todos los workspaces y fuerza normalización/migración en `storage.ts`; cambios de estructura requieren migración probada.
3. **Sin modelos de contenido/progreso:** añadir ejercicios como blobs al modelo actual complicaría autoría, reportes y migraciones. Diseñar tipos antes de acumular sesiones.
4. **Sin pruebas UI/e2e:** errores de navegación, formularios y estados de botones no están cubiertos por las 65 pruebas actuales.
5. **Capacidades son producto y contrato a la vez:** mantener los flags y la copia de cada vista sincronizados; tests de registry previenen que se anuncien capacidades falsas.
6. **Privacidad futura:** si se añade sincronización o servicio externo, definir consentimiento, retención y tratamiento de textos antes de enviar contenido.

## 10. Plan priorizado y criterios de primera versión

El detalle por etapas, dependencias y salidas está en [product-roadmap.md](product-roadmap.md). Resumen:

- **P0:** definir alcance mínimo del primer curso, onboarding de idioma/variante/nivel, modelo de contenido/progreso, primer recorrido de lección con ejercicios y guardado verificable/reanudación; incluir prueba UI/e2e del flujo.
- **P1:** ampliar contenido revisado a los cinco motores, enriquecer feedback y biblioteca, completar recuperación de errores y accesibilidad de flujo.
- **P2:** offline instalable, accesibilidad visual avanzada, importación/exportación y mejoras de navegación.
- **P3:** sincronización/cuentas, adaptación espaciada avanzada, multimedia y traducción remota, cuando existan decisiones y servicio adecuados.

### Criterios de aceptación de una primera versión utilizable

1. Una persona nueva puede elegir idioma, variante regional cuando exista y nivel, y empezar una unidad real sin crear primero una categoría vacía.
2. Hay al menos un recorrido de lección revisado en el idioma piloto que se anuncie como disponible; cada otro espacio sin contenido muestra claramente que está pendiente.
3. La lección incluye contenido, práctica interactiva, corrección y explicación vinculada a esa actividad; el contenido fuera de cobertura no se etiqueta como validado.
4. Un intento incorrecto se conserva y puede repetirse; se ve el progreso completado y el punto exacto para retomar tras recargar.
5. Los datos de cada idioma permanecen aislados; la variante en-US/en-GB se conserva al reiniciar.
6. Si storage falla, se informa con lenguaje claro y no se muestra “guardado”.
7. Las pantallas principales funcionan con teclado y lector de pantalla; errores y resultados se anuncian. No hay desbordamiento horizontal a 320, 375, 768 y 1280 px.
8. Pruebas automáticas cubren el flujo feliz, error de persistencia, aislamiento, reanudación y ejercicios; build y lint siguen pasando.
9. Traductor y cualquier función no disponible permanecen deshabilitados y descritos sin resultados de muestra.
