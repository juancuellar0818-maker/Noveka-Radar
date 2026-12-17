import { Analytics } from "@vercel/analytics/next";
import UtmCapture from "@/components/UtmCapture";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: SITE_NAME,
    url: "/",
    title: "Noveka | Web, WhatsApp con IA y CRM para negocios en Colombia",
    description:
      "Web de alta conversión, asistente de WhatsApp con IA y CRM para negocios locales en Colombia.",
  },
  twitter: { card: "summary_large_image" },
  title: "Noveka | Arquitectura Web, Automatización con IA y CRM en Colombia",
  description:
    "Infraestructura digital, agentes IA en WhatsApp, CRM B2B y automatización comercial para empresas en Colombia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <ToastProvider>{children}</ToastProvider>
        <UtmCapture />
        <Analytics />
      </body>
    </html>
  );
}
