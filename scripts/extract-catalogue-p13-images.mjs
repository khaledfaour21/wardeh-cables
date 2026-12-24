import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pdfPath = path.join(root, "public", "documents", "catalogue.pdf");
const outDir = path.join(root, "public", "images", "catalogue");
fs.mkdirSync(outDir, { recursive: true });

const data = new Uint8Array(fs.readFileSync(pdfPath));
const pdf = await getDocument({ data, verbosity: 0 }).promise;
const page = await pdf.getPage(13);
const ops = await page.getOperatorList();

const names = [];
const seen = new Set();
for (let i = 0; i < ops.fnArray.length; i++) {
  if (ops.fnArray[i] === OPS.paintImageXObject) {
    const name = ops.argsArray[i][0];
    if (!seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }
}

const { default: sharp } = await import("sharp");
const buffers = [];

for (const name of names) {
  const img = await page.objs.get(name);
  const { width, height, data: raw, kind } = img;
  const channels = kind === 3 ? 4 : kind === 2 ? 3 : 0;
  if (!raw || !width || !height || !channels) continue;
  if (raw.length !== width * height * channels) continue;
  buffers.push(
    await sharp(Buffer.from(raw), { raw: { width, height, channels } })
      .webp({ quality: 90 })
      .toBuffer(),
  );
}

if (buffers.length < 1) {
  console.error("no images found on page 13");
  process.exit(1);
}

/** كما في PDF: عمود البكرات (صورة واحدة طويلة) + عمود الهوية وبطاقة المنتج. */
await sharp(buffers[0])
  .webp({ quality: 90 })
  .toFile(path.join(outDir, "packaging-1.webp"));

let second = buffers[1];
if (buffers[2]) {
  const top = await sharp(buffers[1]);
  const bottom = await sharp(buffers[2]);
  const w = Math.max(
    (await top.metadata()).width ?? 0,
    (await bottom.metadata()).width ?? 0,
  );
  const resizeToWidth = (buf) =>
    sharp(buf).resize({ width: w, withoutEnlargement: false });

  const topBuf = await resizeToWidth(buffers[1]).toBuffer();
  const botBuf = await resizeToWidth(buffers[2]).toBuffer();
  const tMeta = await sharp(topBuf).metadata();
  const bMeta = await sharp(botBuf).metadata();
  second = await sharp({
    create: {
      width: w,
      height: (tMeta.height ?? 0) + (bMeta.height ?? 0),
      channels: 3,
      background: "#ffffff",
    },
  })
    .composite([
      { input: topBuf, top: 0, left: 0 },
      { input: botBuf, top: tMeta.height ?? 0, left: 0 },
    ])
    .webp({ quality: 90 })
    .toBuffer();
}

await sharp(second).webp({ quality: 90 }).toFile(path.join(outDir, "packaging-2.webp"));

for (const extra of ["packaging-3.webp", "packaging-4.webp"]) {
  const p = path.join(outDir, extra);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

console.log("saved 2 figures (full reel column + branding column) to", outDir);