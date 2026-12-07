// Quita comentarios de línea completa, el JSDoc inicial y la sangría para guardar el código en Supabase más liviano.
// No toca el contenido de las líneas (solo bordes). Uso: node tools/minify-tsx.mjs <entrada.tsx> <salida.tsx>
import fs from "node:fs";
const [src, dst] = process.argv.slice(2);
let s = fs.readFileSync(src, "utf8").replace(/\r\n/g, "\n");
s = s.replace(/^\/\*\*[\s\S]*?\*\/\n/, "");
const out = s.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//"));
fs.writeFileSync(dst, out.join("\n") + "\n");
console.log(dst, fs.statSync(dst).size, "bytes");
