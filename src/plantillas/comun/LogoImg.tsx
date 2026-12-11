import type { BusinessData } from "../types";

/**
 * Logo subido por el visitante (solo en su navegador). Va siempre como <img>:
 * así un SVG no puede ejecutar scripts. `plate` pone una placa clara detrás para
 * que un logo oscuro o con fondo se lea sobre estilos oscuros.
 */
export function LogoImg({
  data,
  height = 40,
  plate = false,
  className,
}: {
  data: BusinessData;
  height?: number;
  plate?: boolean;
  className?: string;
}) {
  if (!data.logo.customSrc) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={data.logo.customSrc}
      alt={data.logo.showName ? "" : `Logo de ${data.name}`}
      className={className}
      style={{
        display: "block",
        height,
        width: "auto",
        maxWidth: `min(${Math.round(height * 4.2)}px, 46vw)`,
        objectFit: "contain",
        flex: "none",
        ...(plate
          ? { background: "rgba(255,255,255,.94)", padding: "5px 10px", borderRadius: 10, boxSizing: "content-box" }
          : null),
      }}
    />
  );
}
