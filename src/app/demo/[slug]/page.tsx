import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoView } from "@/components/plantillas/DemoView";
import { DEMOS, getDemo } from "@/plantillas/demos";

/**
 * Demos personalizadas para prospectos. Solo accesibles con el link:
 * sin enlaces internos, fuera del sitemap y con noindex.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return DEMOS.map((d) => ({ slug: d.data.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemo(slug);
  return {
    title: demo ? `${demo.data.name} | Propuesta de sitio web` : "Propuesta de sitio web",
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  };
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const demo = getDemo(slug);
  if (!demo) notFound();
  return <DemoView style={demo.style} slug={slug} />;
}
