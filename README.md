# Landing de Gamersito

Página estática, sin dependencias ni servicios externos (sin cookies, analíticas ni fuentes de terceros).

- `index.html` — toda la página (estilos y script adentro).
- `assets/` — logo y captura del monitor en vivo.
- `descargas/` — el instalador que enlaza la página.

## Publicar
Subí la carpeta `web/` entera a cualquier hosting estático (GitHub Pages, Cloudflare Pages, Netlify o el servidor del dominio).

## Nueva versión
1. Copiá `app/package/Gamersito-Setup-<versión>.exe` a `descargas/` y borrá el anterior.
2. En `index.html`, reemplazá `0.46.0` / `0.46` por la versión nueva (enlaces, textos y tamaño).
3. Actualizá el SHA-256: `(Get-FileHash descargas\Gamersito-Setup-<versión>.exe -Algorithm SHA256).Hash`.
