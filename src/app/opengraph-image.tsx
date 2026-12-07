import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/constants/qr";

export const alt = SITE_CONFIG.title;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "linear-gradient(135deg, #08111B 0%, #1B4965 55%, #0E7490 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#1B4965",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            QR
          </div>
          <span style={{ fontSize: "34px", fontWeight: 700 }}>MasitasQR</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.08,
              maxWidth: "900px",
            }}
          >
            Creá, personalizá y descargá códigos QR gratis
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#B8D0E0",
              maxWidth: "860px",
              lineHeight: 1.4,
            }}
          >
            Sin registro, sin vencimientos y 100% privado desde tu navegador.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "22px",
            color: "#E2E8F0",
          }}
        >
          <span>qr.masitasia.com.ar</span>
          <span>Un proyecto libre de MasitasIA</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
