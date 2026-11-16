# Roadmap de producto — Vocably

Basado en la [auditoría del estado actual](product-audit.md). El objetivo inmediato es cerrar un ciclo de aprendizaje real; no ampliar gramática ni conectar servicios por anticipado.

## Orden y dependencias

```text
Etapa 0: decisiones del MVP + contenido de prueba
                    ↓
Etapa 1: vertical slice de aprendizaje local (P0)
                    ↓
Etapa 2: cobertura editorial para las cinco identidades + biblioteca/progreso (P1)
                    ↓
Etapa 3: robustez, accesibilidad y offline (P2)
                    ↓
Etapa 4: sincronización, adaptación avanzada y servicios externos (P3)
```

## Etapa 0 — Definir el MVP

**Prioridad:** P0

**Depende de:** nada

**Salida:** decisiones concretas antes de modelar actividades.

- Definir público y nivel inicial objetivo. Recomendación inicial: A1/autodidacta, con opción de indicar que se empieza desde cero; validar con el usuario.
- Definir contenido mínimo de una unidad y criterios de revisión lingüística/editorial.
- Elegir qué idiomas entran en el primer corte de contenido. Recomendación: preparar el modelo para los cinco y publicar solo paquetes que tengan contenido verificado, empezando por un piloto acordado. No presentar los otros como cursos si están vacíos.
- Definir si el progreso será completamente local en el primer MVP (recomendado) y si se requiere exportar/respaldar datos.

## Etapa 1 — Primer ciclo completo de aprendizaje

**Prioridad:** P0 — imprescindible para que el producto cumpla su propósito.

**Depende de:** Etapa 0.

**Meta:** una persona completa una lección breve y puede retomarla después.

### Trabajo

1. **Onboarding liviano:** seleccionar idioma, variante aplicable y nivel; guardar selección en el workspace. Dejar cambiarla luego desde configuración.
2. **Modelo de contenido separado del progreso:** curso → unidad → lección → actividad con IDs estables y contenido revisado. Progreso/intentos se almacenan aparte para poder actualizar una lección sin borrar historial.
3. **Lección vertical:** explicación corta, vocabulario contextual y objetivo gramatical explícito a partir de una fuente editorial revisada.
4. **Ejercicios iniciales determinísticos:** reconocimiento/elección, asociación y respuesta controlada. Cada actividad declara respuestas aceptadas y explicación; evitar usar el validador gramatical general como calificador universal.
5. **Retroalimentación y repetición:** guardar respuesta, resultado, momento e ID de actividad; ofrecer “reintentar incorrectas” sin alterar el contenido original.
6. **Continuación:** persistir lección y actividad actual y mostrar “Continuar aprendiendo” en el dashboard.
7. **Guardado observable:** reemplazar el estado estático con guardando/guardado/error; simular storage denegado y cuota en pruebas.
8. **Pruebas de flujo:** unitarias de calificación, integración de persistencia y e2e/UI de elección → responder → feedback → recargar → retomar.

### Criterios para cerrar P0

- Una persona puede elegir su contexto y completar una lección real de principio a fin.
- El feedback se deriva de los datos de actividad y explica una respuesta; no hay respuestas o traducciones inventadas.
- Un error queda disponible para repetir y se conserva tras recargar.
- Al volver, la app ofrece el progreso y punto de reanudación correctos.
- Si el almacenamiento falla, se muestra un error recuperable en vez de afirmar que se guardó.
- Idiomas sin paquete de contenido muestran estado “contenido en preparación” y no ofrecen lección falsa.

## Etapa 2 — Completar una experiencia consistente por idioma

**Prioridad:** P1 — necesario para que los cinco workspaces sean opciones reales de aprendizaje.

**Depende de:** modelo, renderer y persistencia probados en P0.

- Crear/revisar paquetes de vocabulario, gramática y ejercicios para es-AR, en-US/en-GB, de-DE, it-IT y pt-BR. Solo activar paquetes revisados.
- Definir diferencias regionales en el contenido de forma separada del núcleo y mostrarlas al estudiante cuando aporten aprendizaje.
- Permitir notas o elementos de biblioteca asociados a vocabulario/lecciones; editar y borrar elementos creados por la persona.
- Enriquecer revisión: errores persistentes, conceptos pendientes, progreso por unidad y filtros por tipo de actividad.
- Integrar hallazgos de corrector como apoyo opcional; no afirmar que el motor cubre la totalidad del contenido de una lección.
- Agregar fixtures de contenido de prueba y contratos que impidan paquetes incompletos anunciados como listos.

## Etapa 3 — Robustez, accesibilidad y uso sin conexión

**Prioridad:** P2 — mejoras importantes tras demostrar valor del aprendizaje.

**Depende de:** P0 y esquema local estable de progreso/contenido.

- Corregir estados de error para traductor/corrector y cualquier futura API con manejo visible, reintento y recuperación de foco.
- Añadir rutas o estado URL para las vistas relevantes y estados recuperables tras refresh.
- Auditar teclado, lector de pantalla, contraste, tamaños táctiles, foco modal y mensajes anunciados.
- Probar anchos 320, 375, 768, 1024 y 1280 px con overflow, formularios, navegación y modal.
- Diseñar PWA: manifiesto, iconos, service worker, versión/invalidación de caché y estrategia offline. Mantener contenido de aprendizaje local disponible; no cachear textos personales inadvertidamente.
- Evaluar IndexedDB si el volumen real de contenido/intentos supera el uso razonable de localStorage; migrar con copia/validación y pruebas antes de retirar el esquema previo.
- Añadir exportación/restauración de progreso local antes de riesgos de pérdida de datos.

## Etapa 4 — Funciones futuras

**Prioridad:** P3 — avanzar solo después de requisitos, privacidad y financiación decididos.

- Sincronización entre dispositivos y cuentas requieren backend, autenticación, modelo de privacidad y política de retención.
- Repetición espaciada adaptativa requiere historial suficiente y una política explicable; no debe priorizarse antes del ciclo básico.
- Audio, pronunciación y reconocimiento requieren contenido/servicios apropiados, consentimiento de micrófono y pruebas en dispositivos reales.
- Traducción requiere decisión sobre proveedor, coste, privacidad del texto, disponibilidad offline y tratamiento regional. La UI actual debe seguir mostrando “no configurado” hasta entonces.
- Actividades generadas por IA no son necesarias para el MVP; si se consideran, necesitarán evaluación, trazabilidad y fallback determinístico.

## Dependencias entre decisiones y trabajo

| Trabajo | Requiere previamente |
| --- | --- |
| Modelo de lección y actividad | Definición de nivel, contenido y cómo se considera correcta una respuesta |
| Persistencia de intentos | Identificadores estables de actividad y política de actualización de contenido |
| Repetición de errores | Registro de intento y resultado; estados de actividad versionados |
| Cursos para los cinco motores | Revisión lingüística por variante y criterios de calidad de contenido |
| Offline/PWA | Estrategia de versionado, tamaño de paquetes y política de datos personales |
| Sincronización | Backend, identidad, privacidad, resolución de conflicto y recuperación de cuenta |
| Traducción externa | Proveedor elegido, coste permitido, privacidad, cuota y manejo de errores |

## Primera tarea concreta recomendada

Realizar un **vertical slice de una lección A1 de es-AR**: acordar el objetivo y fuentes del contenido, definir tipos separados para contenido/actividad/intentos, implementar una lección breve con dos formatos de ejercicio determinísticos, guardar progreso local y reanudar tras recarga. Incluir estado real de guardado y prueba UI del flujo completo. Una vez que el ciclo funciona y se valida con una persona, reutilizar el modelo para los demás paquetes lingüísticos sin cambiar sus motores.
