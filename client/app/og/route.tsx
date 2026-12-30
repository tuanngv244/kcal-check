import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const dynamic = "force-static";
export async function GET() {
  const image = await readFile(
    join(process.cwd(), "client/public/icons/kalo-512.png"),
  );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff3dc",
        padding: 70,
        color: "#39271f",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
        <div style={{ fontSize: 88, fontWeight: 700, color: "#dc4b0b" }}>
          Kalo
        </div>
        <div style={{ fontSize: 48, marginTop: 22 }}>Tính calories bữa ăn</div>
        <div style={{ fontSize: 28, marginTop: 22 }}>
          Tra món · Chỉnh khẩu phần · Lưu bữa ăn
        </div>
        <div style={{ fontSize: 24, marginTop: 45 }}>ans-game.fun</div>
      </div>
      <img
        width={310}
        height={310}
        style={{ borderRadius: 60 }}
        src={"data:image/png;base64," + image.toString("base64")}
        alt=""
      />
    </div>,
    { width: 1200, height: 630 },
  );
}
