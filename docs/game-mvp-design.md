# Vocably: diseño del primer recorrido de aventura

## Auditoría de partida

El repositorio tiene navegación React, workspaces separados dentro de `localStorage`, cursos estáticos tipados y sesiones académicas que conservan borradores, respuestas y resultado. La lección `es-ar-a1-presentaciones-vos-sos-01` es la única unidad de contenido publicada. Los contratos de los cinco motores no anuncian aprendizaje ni generación de actividades.

No se encontró una copia identificable de Vocabulary Personal v3.0 en Vocably ni un archivo de referencia con ese nombre en Documents. Por eso esta etapa no atribuye personajes, cifras o mecánicas exactas a v3.0. El tablero y su personaje son una identidad nueva de Vocably; la recuperación fiel de elementos originales queda pendiente hasta disponer de esa referencia.

## Arquitectura implementada

- `features/game/types.ts`: contratos de progreso, sesión, respuesta, nodo y recompensa.
- `features/game/content/es-ar-a1.ts`: paquete editorial finito para un mundo y tres nodos; reutiliza conceptos y frases ya presentes en la lección A1. No consulta otro motor.
- `features/game/progression.ts`: reglas puras de desbloqueo, intentos, vidas, escudo, estrellas, recompensas, nivel de jugador y racha.
- `features/game/activities/*`: evaluadores y componentes visuales separados por mecánica.
- `features/game/AdventureView.tsx`: tablero, estado regional disponible y renderer del desafío activo.
- El estado de juego vive en el workspace del idioma, junto a sesiones académicas, pero en un campo separado. La finalización académica puede desbloquear práctica y otorgar una recompensa única, sin alterar el puntaje del juego.

## Reglas de progresión

- Solo `es-AR/A1` publica nodos. Los demás idiomas y variantes muestran contenido pendiente.
- Los nodos se abren por requisito: el segundo requiere el primer nodo o la lección académica; el jefe requiere el segundo nodo.
- Un intento tiene tres vidas. La primera equivocación por sesión queda absorbida por la habilidad real del personaje; las siguientes restan una vida. Con cero vidas, la sesión falla y no desbloquea.
- Estrellas: 3 si todas las actividades fueron correctas al primer intento; 2 desde 75%; 1 al completar el nodo con menor rendimiento.
- XP y monedas se otorgan una sola vez por nodo superado. Repetir permite practicar y actualizar el mejor resultado, pero no crear moneda o XP.
- La lección académica otorga una recompensa única por identificador de lección. La puntuación académica no se suma a las estrellas.
- El nivel de jugador es `1 + floor(XP / 100)`. La racha cuenta días locales consecutivos con una primera finalización recompensada.
- Las métricas de tablero, rendimiento, progreso académico y evidencia de aprendizaje se muestran por separado. No se declara dominio de un concepto con este volumen de intentos.

## Mecánicas respaldadas por el contenido disponible

Habilitadas: descubrir `vos` desde la descripción presente en la lección; ordenar letras de la forma `sos`; memoria de pares con las dos relaciones explícitas de la lección; ordenar la frase documentada; y completar `sos` en la consigna documentada.

Pendientes por falta de datos comprobados: inventarios de sinónimos y antónimos, comprensión auditiva/audio, contenido de los otros cuatro motores, otros niveles y mundos jugables. No se crean respuestas lingüísticas nuevas para completar esos modos.

## Compatibilidad y persistencia

El esquema actual se conserva. Workspaces anteriores normalizan `gameProgress` a un estado vacío y mantienen módulos, biblioteca, variantes y sesiones existentes. La escritura sigue usando `saveAppData`; el indicador de error no declara guardado cuando falla `localStorage`. No se añade backend, cuenta, dependencia ni migración de motores.
