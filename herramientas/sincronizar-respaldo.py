"""
Copia los productos de productos.json a productos-respaldo.js.

El respaldo solo se usa cuando abres index.html con doble clic (sin servidor),
porque así el navegador no deja leer productos.json. En internet (GitHub Pages,
Netlify, etc.) siempre se usa productos.json.

Uso (desde la carpeta del catálogo):
    python herramientas/sincronizar-respaldo.py
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
datos = json.loads((RAIZ / "productos.json").read_text(encoding="utf-8"))
js = ("// ARCHIVO GENERADO: no lo edites a mano. Edita productos.json y ejecuta\n"
      "// herramientas/sincronizar-respaldo.py\n"
      "window.PRODUCTOS_RESPALDO = " + json.dumps(datos["productos"], ensure_ascii=False, indent=2) + ";\n")
(RAIZ / "productos-respaldo.js").write_text(js, encoding="utf-8")
print(f"Respaldo actualizado con {len(datos['productos'])} productos.")
