# Landing de Gamersito

Página estática, sin dependencias ni servicios externos (sin cookies, analíticas ni fuentes de terceros).

- `index.html` — toda la página (estilos y script adentro).
- `assets/` — logo y captura del monitor en vivo.
- Los botones de descarga apuntan al instalador de la última versión publicada en GitHub Releases (`releases/latest/download/Gamersito-Setup.exe`). `descargas/` es solo local y no se sube.

## Publicar
Se publica sola con GitHub Pages desde la rama `main` de este repo: https://endlesscodestudiotm.github.io/gamersito-web/

## Nueva versión del instalador
1. Creá un release nuevo en este repo (por ejemplo `v0.47.0`) y subí el instalador con el nombre fijo `Gamersito-Setup.exe`. Los botones apuntan siempre al último release, así que no hay que tocar los enlaces.
2. En `index.html` y `assets/i18n-en.js`, actualizá la versión, el tamaño y el SHA-256 (`(Get-FileHash Gamersito-Setup.exe -Algorithm SHA256).Hash`).

## Probar en el celu
Desde el repo privado: `dotnet run herramientas/web-preview.cs -- web 8090` y abrí `http://<nombre-de-la-pc>.local:8090/` en la misma Wi-Fi.
