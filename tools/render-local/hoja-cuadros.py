# Hoja de contacto de los cuadros sueltos de vector.mjs: python hoja-cuadros.py <carpeta> [columnas] [ancho]
import sys, glob
from PIL import Image
d = sys.argv[1]; c = int(sys.argv[2]) if len(sys.argv) > 2 else 6; w = int(sys.argv[3]) if len(sys.argv) > 3 else 360; h = w * 16 // 9
L = sorted(glob.glob(d + '/cuadros/*.png')); n = c * 2
for k in range(0, len(L), n):
    q = L[k:k+n]; s = Image.new('RGB', (c * w, ((len(q) - 1) // c + 1) * h))
    for i, p in enumerate(q): s.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), ((i % c) * w, (i // c) * h))
    s.save(f'{d}/hoja{k // n}.jpg', quality=92)
print(len(L))
