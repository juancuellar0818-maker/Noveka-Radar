import { ImageResponse } from "next/og";

export const alt = "Noveka: web, asistentes de WhatsApp con IA y CRM para negocios en Colombia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #05070B 0%, #0B0F17 60%, #12234d 100%)",
          color: "#F8FAFC",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#60A5FA", letterSpacing: 6 }}>
          NOVEKA
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800, marginTop: 24, lineHeight: 1.08 }}>
          Tu negocio contesta aunque ya hayas cerrado
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#94A3B8", marginTop: 28 }}>
          Web + asistente de WhatsApp con IA + CRM · Cali, Colombia
        </div>
      </div>
    ),
    size
  );
}
