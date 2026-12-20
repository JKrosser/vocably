# CLAUDE.md

## Graphify
- Al empezar una tarea de código, si no existe graphify-out/graph.json, corré: pip install -q graphifyy && graphify extract . --code-only && graphify cluster-only . --no-label (tarda segundos y no usa tokens).
- Usá el grafo para ubicar dónde está algo antes de buscar a ciegas: graphify def NOMBRE, graphify callers NOMBRE, graphify importers ARCHIVO, graphify query "pregunta".
- El grafo es para orientarte, no reemplaza leer: si para hacer bien la tarea necesitás abrir un archivo entero, abrilo normalmente.
- Después de cambiar código, si vas a seguir usando el grafo, corré graphify update .
- No instales los hooks de Graphify (graphify claude install) ni el modo --strict.
