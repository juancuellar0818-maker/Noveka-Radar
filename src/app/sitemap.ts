import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { STYLES } from "@/plantillas/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    {
      url: `${SITE_URL}/recursos/whatsapp-que-vende`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...STYLES.map((st) => ({
      url: `${SITE_URL}/ejemplos/${st.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
