import type { Metadata } from "next";
import { TemplatePreview } from "@/components/plantillas/TemplatePreview";
import { STYLES } from "@/plantillas/registry";

export const metadata: Metadata = {
  title: "Vista previa de plantilla | Noveka",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return STYLES.map((s) => ({ slug: s.slug }));
}

export default async function PlantillaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TemplatePreview slug={slug} />;
}
