# Mini servidor de Claude para la demo pública

La demo de GitHub Pages es pública, así que la clave de API no puede ir dentro de la app: cualquiera podría copiarla. Este mini servidor (un Cloudflare Worker) guarda la clave como secreto, recibe el texto desde la app, le pregunta a Claude y devuelve la respuesta.

## Límites

- Solo atiende a `https://jkrosser.github.io` y a `http://localhost:5173` (desarrollo).
- 8 consultas por minuto por visitante y 60 por minuto en total.
- Solo los modelos de la app (Haiku y Sonnet), textos de hasta 6000 caracteres y respuestas de hasta 3000 tokens.
- El corte final es el tope de gasto mensual de la consola de Anthropic.

## Publicarlo (una sola vez)

1. En la consola de Anthropic: crear una clave de API y poner un tope de gasto mensual.
2. En esta carpeta:
   ```
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put ANTHROPIC_API_KEY
   ```
   `deploy` muestra la dirección del servidor (`https://vocably-claude.<tu-subdominio>.workers.dev`). `secret put` pide la clave: se pega ahí y queda guardada en Cloudflare, no en el repo.
3. En GitHub: Settings → Secrets and variables → Actions → Variables → `CLAUDE_PROXY_URL` con esa dirección, y volver a correr «Publicar en GitHub Pages».

Para cambiar los límites, editar `wrangler.toml` y volver a correr `npx wrangler deploy`.
