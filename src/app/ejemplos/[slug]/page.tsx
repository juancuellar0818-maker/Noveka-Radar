import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicExample } from "@/components/plantillas/PublicExample";
import { STYLES, getStyle } from "@/plantillas/registry";

export function generateStaticParams() {
  return STYLES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const style = getStyle(slug);
  return {
    title: style ? `Ejemplo de web: ${style.name} | Noveka` : "Ejemplo de web | Noveka",
    description: "Ejemplo de diseño web de Noveka con datos ficticios, hecho para negocios locales de Colombia.",
  };
}

export default async function EjemploPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ negocio?: string }>;
}) {
  const { slug } = await params;
  const { negocio } = await searchParams;
  if (!getStyle(slug)) notFound();
  return <PublicExample slug={slug} negocio={negocio} />;
}
