import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "images");

async function rasterize(pdfPath, outName, scale = 4) {
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const pdf = await getDocument({ data, verbosity: 0 }).promise;
  const page = await pdf.getPage(1);
  const vp = page.getViewport({ scale });
  const canvas = createCanvas(vp.width, vp.height);
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const { default: sharp } = await import("sharp");
  const trimmed = await sharp(canvas.toBuffer("image/png"))
    .trim({ threshold: 12 })
    .toBuffer();
  const meta = await sharp(trimmed).metadata();
  const targetH = 80;
  const w =
    meta.width && meta.height
      ? Math.round((meta.width / meta.height) * targetH)
      : undefined;
  await sharp(trimmed)
    .resize({
      height: targetH,
      width: w,
      fit: "inside",
      withoutEnlargement: false,
    })
    .webp({ quality: 92 })
    .toFile(path.join(outDir, outName));
}

const attachDir = path.join(
  process.env.USERPROFILE || "",
  ".cursor",
  "projects",
  "d-zero-media-wardah-website",
  "attachments",
  "115f5e51-4b72-491f-b81d-c76ee3e80734",
);

const blackPdf = path.join(attachDir, "black.pdf");
if (!fs.existsSync(blackPdf)) {
  console.error("Missing", blackPdf);
  process.exit(1);
}
await rasterize(blackPdf, "zero-media-black.webp");
console.log("saved zero-media-black.webp");