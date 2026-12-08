"use client";

import { useEffect, useRef } from "react";

/**
 * Marca con data-visible="true" cada elemento [data-reveal] dentro del
 * contenedor cuando entra en pantalla. La animación la define cada estilo en
 * su CSS (solo opacity/transform: nunca clip-path, porque el observador lo
 * toma como "no visible"). Red de seguridad: a los 3 s todo se muestra, para
 * que el contenido nunca quede oculto si el observador no responde.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const showAll = () => items.forEach((el) => (el.dataset.visible = "true"));
    if (typeof IntersectionObserver === "undefined") {
      showAll();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.visible = "true";
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    items.forEach((el) => io.observe(el));
    const safety = window.setTimeout(() => {
      // Solo lo que ya quedó por encima del borde inferior de la pantalla.
      items.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.dataset.visible = "true";
      });
    }, 1500);
    return () => {
      window.clearTimeout(safety);
      io.disconnect();
    };
  }, []);

  return ref;
}
