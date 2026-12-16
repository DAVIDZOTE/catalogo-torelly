# Catálogo Torelly

Catálogo web estático: no necesita servidor, base de datos ni registro. Pesa unos 230 KB en total.

## Ver el catálogo
Abre `index.html` con doble clic. Funciona sin internet, aunque las tipografías se ven mejor cuando hay conexión.

## Qué cambiar y dónde

| Quiero cambiar… | Archivo | Busca |
|---|---|---|
| Productos, precios, tallas, fotos | `productos.json` | cada bloque `{ }` |
| Número de WhatsApp | `app.js` | `CONFIG.whatsapp` |
| Redes sociales | `app.js` | `CONFIG.redes` |
| Enlace a la web principal | `app.js` | `CONFIG.webPrincipal` (el enlace queda oculto mientras sea `#`) |
| Moneda | `app.js` | `CONFIG.moneda` / `CONFIG.locale` |
| Colores, bordes, sombras, tipografías | `styles.css` | bloque `:root` al inicio |
| Logotipo | `img/marca/logo-torelly.svg` | reemplaza el archivo |
| Forma del toro de partículas | `app.js` | `LOGO_PATH` |
| Frase de portada y pasos de compra | `index.html` | comentarios ✏️ |

Todos los puntos editables están marcados con ✏️ en el código.

## Fotos
- `img/originales/`: tus fotos tal como salen de la cámara (copia de seguridad).
- `img/catalogo/`: versiones ajustadas que usa el catálogo.
- Para pasar de una carpeta a otra: `pip install pillow` y después `python herramientas/ajustar-imagenes.py`. El script las deja cuadradas con márgenes (sin recortar el producto) y en `.webp` liviano.

Cada referencia tiene su carpeta en `img/catalogo/` con `portada.webp` (tarjeta) y `01.webp`, `02.webp`… (galería).

## Después de editar productos.json
Ejecuta `python herramientas/sincronizar-respaldo.py`. Así el catálogo también se actualiza cuando lo abres con doble clic. En internet siempre se lee `productos.json`.

## Publicarlo gratis
- **Netlify Drop:** entra a app.netlify.com/drop y arrastra la carpeta completa.
- **GitHub Pages:** sube la carpeta a un repositorio y activa Pages en la configuración.
