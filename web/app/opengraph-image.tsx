import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#F7F1E8", color: "#1C140F", padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 72, fontWeight: 700 }}>AgroAlerta AI</div>
          <div style={{ fontSize: 36, marginTop: 16 }}>Mirá la hoja. Cuidá el café.</div>
        </div>
      </div>
    ),
    size,
  );
}
