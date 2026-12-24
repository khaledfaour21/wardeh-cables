import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PDFParse } from "pdf-parse";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "scripts", "pdf-extract");
fs.mkdirSync(outDir, { recursive: true });

const files = [
  ["quality-guide", "public/documents/quality-guide.pdf"],
  ["product-guide-ar", "public/documents/product-guide-ar.pdf"],
  ["catalogue", "public/documents/catalogue.pdf"],
];

for (const [name, rel] of files) {
  const buf = fs.readFileSync(path.join(root, rel));
  const parser = new PDFParse({ data: buf });
  const info = await parser.getInfo();
  const text = await parser.getText();
  await parser.destroy();
  const meta = {
    pages: text.total,
    title: info.info?.Title,
    textLength: text.text.length,
  };
  fs.writeFileSync(
    path.join(outDir, `${name}-meta.json`),
    JSON.stringify(meta, null, 2),
  );
  fs.writeFileSync(path.join(outDir, `${name}.txt`), text.text, "utf8");
  for (const p of text.pages) {
    fs.writeFileSync(
      path.join(outDir, `${name}-p${String(p.num).padStart(2, "0")}.txt`),
      p.text,
      "utf8",
    );
  }
  console.log(name, meta.pages, "pages", meta.textLength, "chars");
}