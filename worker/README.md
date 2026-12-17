# Mini servidor de Claude para la demo pública

La demo de GitHub Pages es pública, así que la clave de API no puede ir dentro de la app: cualquiera podría copiarla. Este mini servidor (un Cloudflare Worker) guarda la clave como secreto, recibe el texto desde la app, le pregunta a Claude y devuelve la respuesta.

## Límites

- Solo atiende a `https://jkrosser.github.io` y a `http://localhost:5173` (desarrollo).
- 8 consultas por minuto por visitante y 60 por minuto en total.
- Solo los modelos de la app (Haiku y Sonnet), textos de hasta 6000 caracteres y respuestas de hasta 3000 tokens.
- El corte final es el tope de gasto mensual de la consola de Anthropic.

## Dictado por voz

`POST /transcribe?lang=it` recibe el audio en WAV y lo transcribe con Whisper large v3 turbo en Workers AI (binding `AI` en `wrangler.toml`). No usa la clave de Anthropic: corre en la misma cuenta de Cloudflare, que en el plan gratis incluye ~10.000 «neuronas» por día (unos 200 minutos de audio). Pasado eso cuesta unos USD 0,0005 por minuto. Tiene el mismo límite de 8 pedidos por minuto por visitante.

## Publicación automática

`.github/workflows/worker.yml` publica el servidor cada vez que cambia `worker/` en main, si el repo tiene el secreto `CLOUDFLARE_API_TOKEN` (`CLOUDFLARE_ACCOUNT_ID` es opcional).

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
