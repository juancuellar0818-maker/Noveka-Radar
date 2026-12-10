// Movimientos de las piezas 3D como funciones puras del cuadro.
// Los usan la escena (React/three) y el script que exporta el seguimiento de la pantalla del
// teléfono (Node), así los dos calculan exactamente la misma posición.
// JS plano (no TS) para que Node lo pueda importar sin compilar.

export const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
// Resorte con un pequeño sobrepaso (overshoot), determinista.
export const resorte = (t) => {
  const x = Math.min(1, Math.max(0, t));
  return 1 - Math.exp(-6 * x) * Math.cos(9 * x);
};
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

// Cámara fija de las piezas (la que se mueve es la pieza). fov vertical en grados.
export const CAMARA_PIEZA = { fov: 30, pos: [0, 0, 10], mira: [0, 0, 0] };

/** Pose de una ficha (o del teléfono) en el cuadro f de una pieza de `n` cuadros. */
export function pose(mov, f, n) {
  const t = f / Math.max(1, n - 1);
  switch (mov) {
    case "giro": {
      const k = resorte(t * 1.25);
      return {
        pos: [0, Math.sin(t * TAU * 0.5) * 0.12, 0],
        rot: [lerp(0.35, 0.12, ease(t)), lerp(-1.9, 0.18, k), lerp(-0.15, 0.04, k)],
        escala: 1,
      };
    }
    case "acercamiento": {
      const k = ease(t);
      return {
        pos: [lerp(1.6, -0.25, k), lerp(-1.2, 0.15, k), lerp(-16, 2.2, k)],
        rot: [lerp(0.6, 0.1, k), lerp(2.6, -0.2, k), lerp(0.5, -0.06, k)],
        escala: 1,
      };
    }
    case "flotar": {
      // Bucle perfecto: todo depende de sin/cos de una vuelta completa.
      const a = (f / n) * TAU;
      return { pos: [Math.sin(a) * 0.08, Math.sin(a) * 0.16, 0], rot: [0.12 + Math.sin(a) * 0.08, Math.sin(a + 1) * 0.4, Math.cos(a) * 0.05], escala: 1 };
    }
    case "tel-entra": {
      const k = resorte(t * 1.15);
      return { pos: [lerp(0.4, 0, k), lerp(-7, 0, k), lerp(-2, 0, k)], rot: [lerp(-0.55, -0.22, k), lerp(0.55, -0.3, k), lerp(0.12, 0.03, k)], escala: 1 };
    }
    case "tel-orbita": {
      const k = ease(t);
      return { pos: [0, Math.sin(t * Math.PI) * 0.1, 0], rot: [lerp(-0.12, -0.26, k), lerp(0.42, -0.42, k), 0.02], escala: 1 };
    }
    case "tel-flotar": {
      const a = (f / n) * TAU;
      return { pos: [0, Math.sin(a) * 0.12, 0], rot: [-0.2 + Math.sin(a) * 0.05, -0.28 + Math.sin(a + 1.2) * 0.12, Math.cos(a) * 0.025], escala: 1 };
    }
    default:
      return { pos: [0, 0, 0], rot: [0, 0, 0], escala: 1 };
  }
}

// Medidas del teléfono (unidades de la escena). La pantalla es el rectángulo del frente.
export const TELEFONO = { ancho: 3.0, alto: 6.2, grosor: 0.32, radio: 0.46, pantalla: { ancho: 2.72, alto: 5.9 } };
export const CAMARA_TELEFONO = { fov: 30, pos: [0, 0, 15.5], mira: [0, 0, 0] };
