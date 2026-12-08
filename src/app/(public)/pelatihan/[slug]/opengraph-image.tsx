import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getTrainingDetail, getTrainingSlugs } from "@/lib/data/training";
import { formatDateRange } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/labels";

export const alt = "Pelatihan Fresh Consultant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Own export, so the image is prerendered per slug like the page.
export async function generateStaticParams() {
  return (await getTrainingSlugs()).map((slug) => ({ slug }));
}

// Uncached fs reads would make this route dynamic under cacheComponents, so they sit in a cached helper.
async function loadAssets() {
  "use cache";
  const [font, logo] = await Promise.all([
    readFile(path.join(process.cwd(), "assets/fonts/Montserrat-SemiBold.ttf")),
    readFile(path.join(process.cwd(), "public/brand/logo-white.png")),
  ]);
  return { fontB64: font.toString("base64"), logoB64: logo.toString("base64") };
}

export default async function TrainingOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const detail = await getTrainingDetail((await params).slug);
  const { fontB64, logoB64 } = await loadAssets();
  const font = new Uint8Array(Buffer.from(fontB64, "base64")).buffer;
  const logo = `data:image/png;base64,${logoB64}`;

  const title = detail?.training.title ?? "Pelatihan";
  const next = detail?.schedules[0];
  const pills = [
    METHOD_LABEL[detail?.training.method ?? "offline"],
    next?.city ?? (detail?.training.method === "online" ? "Online" : null),
    detail?.training.is_certified ? "Bersertifikat" : null,
  ].filter((p): p is string => Boolean(p));
  const when = next ? formatDateRange(next.start_date, next.end_date) : "Jadwal segera diumumkan";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 72,
          color: "white",
          backgroundImage: "linear-gradient(135deg, #000D27 0%, #1D4EA3 100%)",
          fontFamily: "Montserrat",
        }}
      >
        <img src={logo} alt="" width={142} height={72} style={{ width: 142, height: 72 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", fontSize: 56, lineHeight: 1.15, fontWeight: 600, maxWidth: 1040 }}>{title}</div>
          <div style={{ display: "flex", gap: 16 }}>
            {pills.map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.16)",
                  fontSize: 24,
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, opacity: 0.9 }}>{when}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Montserrat", data: font, weight: 600, style: "normal" }] },
  );
}
