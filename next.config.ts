import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Las demos para prospectos (/demo/[slug]) no deben aparecer en buscadores.
  async headers() {
    return [
      {
        source: "/demo/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/demos/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        // Prototipos para clientes: solo por link, fuera de buscadores.
        source: "/prototipos/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  // Demos estáticas para clientes (public/demos/*): URL corta sin index.html.
  async rewrites() {
    return [{ source: "/demos/llamada-ia", destination: "/demos/llamada-ia/index.html" }];
  },
};

export default nextConfig;
