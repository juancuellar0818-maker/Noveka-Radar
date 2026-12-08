import type { SyntheticEvent } from "react";

export interface Img {
  src: string;
  alt: string;
}

/** Pide a Google un tamaño razonable para sus fotos (sin sufijo devuelve el original, que pesa mucho). */
export function sized(src: string, w: number): string {
  if (src.includes("googleusercontent.com") && !src.includes("=")) return `${src}=w${w}`;
  return src;
}

/** Si la foto no carga, oculta su contenedor para no dejar un hueco con el ícono de imagen rota. */
function hideOnError(e: SyntheticEvent<HTMLImageElement>) {
  const el = e.currentTarget;
  (el.closest("figure") ?? el).setAttribute("hidden", "");
}

/** Foto del negocio. El tamaño lo da el CSS del estilo (object-fit: cover). */
export function Foto({ img, w = 900, eager = false }: { img: Img; w?: number; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={sized(img.src, w)}
      alt={img.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={hideOnError}
    />
  );
}

/** Galería: cada estilo le da su forma con el prefijo de clase (`${p}-gal`). */
export function Galeria({ p, items }: { p: string; items: Img[] }) {
  return (
    <div className={`${p}-gal`}>
      {items.map((img) => (
        <figure key={img.src} data-reveal>
          <Foto img={img} w={800} />
        </figure>
      ))}
    </div>
  );
}
