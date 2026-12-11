/**
 * Procesa el logo que sube el visitante. Todo ocurre en el navegador: el archivo
 * se lee y se reduce aquí, y el resultado (data URL) solo se guarda en sessionStorage.
 * Nunca se envía a ningún servidor ni a Storage.
 */

export const LOGO_ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";
const MAX_BYTES = 3 * 1024 * 1024; // archivo original
const MAX_SVG_BYTES = 200 * 1024;
const MAX_W = 800;
const MAX_H = 320;

export type LogoResult = { ok: true; src: string } | { ok: false; error: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("load"));
    img.src = src;
  });
}

export async function procesarLogo(file: File): Promise<LogoResult> {
  const type = file.type;
  if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(type)) {
    return { ok: false, error: "Usa un archivo PNG, JPG, WEBP o SVG." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "El archivo pesa más de 3 MB. Prueba con una versión más liviana." };
  }

  try {
    if (type === "image/svg+xml") {
      if (file.size > MAX_SVG_BYTES) return { ok: false, error: "El SVG pesa más de 200 KB. Exporta uno más liviano." };
      const text = await file.text();
      if (!/<svg[\s>]/i.test(text)) return { ok: false, error: "Ese archivo no parece un SVG válido." };
      // Defensa en profundidad: igual se muestra solo como <img> (los scripts no corren ahí).
      if (/<script|<foreignObject|\son\w+\s*=/i.test(text)) {
        return { ok: false, error: "Ese SVG trae scripts o contenido embebido. Exporta uno limpio (solo formas)." };
      }
      const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
      const img = await loadImage(src);
      if (!img.naturalWidth || !img.naturalHeight) {
        return { ok: false, error: "El SVG no tiene tamaño definido (le falta el viewBox)." };
      }
      return { ok: true, src };
    }

    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const scale = Math.min(1, MAX_W / img.naturalWidth, MAX_H / img.naturalHeight);
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return { ok: false, error: "Tu navegador no pudo procesar la imagen." };
      ctx.drawImage(img, 0, 0, w, h);
      let src = type === "image/jpeg" ? canvas.toDataURL("image/jpeg", 0.9) : canvas.toDataURL("image/png");
      if (src.length > 900_000) src = canvas.toDataURL("image/webp", 0.88);
      return { ok: true, src };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return { ok: false, error: "No se pudo leer la imagen. Prueba con otro archivo." };
  }
}
