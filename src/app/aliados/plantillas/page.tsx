import type { Metadata } from "next";
import { TemplateGallery } from "@/components/plantillas/TemplateGallery";

export const metadata: Metadata = {
  title: "Plantillas web | Aliados Noveka",
  robots: { index: false, follow: false },
};

export default function AliadosPlantillasPage() {
  return <TemplateGallery />;
}
