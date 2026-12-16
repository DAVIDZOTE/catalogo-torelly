"""
Ajusta las fotos de img/originales/ para el catálogo y las guarda en img/catalogo/.

- Las deja cuadradas agregando márgenes (nunca recorta el producto).
- Las reduce a un máximo de 900 x 900 px y las guarda en .webp (muy livianas).
- Si la foto tiene fondo transparente, lo conserva.

Uso (desde la carpeta del catálogo):
    pip install pillow
    python herramientas/ajustar-imagenes.py
"""
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "img" / "originales"
DESTINO = RAIZ / "img" / "catalogo"

TAMANO = 900          # lado del cuadrado final, en píxeles
MARGEN = 0.08         # 8 % de aire alrededor del producto
CALIDAD = 82          # calidad WEBP (70-90 recomendado)
FONDO = (0, 0, 0, 0)  # transparente; usa (255, 255, 255, 255) para fondo blanco

def ajustar(ruta: Path) -> Path:
    img = ImageOps.exif_transpose(Image.open(ruta)).convert("RGBA")
    util = int(TAMANO * (1 - 2 * MARGEN))
    img.thumbnail((util, util), Image.LANCZOS)
    lienzo = Image.new("RGBA", (TAMANO, TAMANO), FONDO)
    lienzo.paste(img, ((TAMANO - img.width) // 2, (TAMANO - img.height) // 2), img)
    salida = DESTINO / (ruta.stem.lower().replace(" ", "-") + ".webp")
    lienzo.save(salida, "WEBP", quality=CALIDAD, method=6)
    return salida

if __name__ == "__main__":
    DESTINO.mkdir(parents=True, exist_ok=True)
    fotos = [p for p in ORIGEN.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    for foto in fotos:
        print("✓", foto.name, "→", ajustar(foto).relative_to(RAIZ))
    print(f"Listo: {len(fotos)} imágenes ajustadas.")
