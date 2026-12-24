import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const extractDir = path.join(root, "scripts", "pdf-extract");
const outDir = path.join(root, "lib", "document-content");
fs.mkdirSync(outDir, { recursive: true });

const AR = /\p{Script=Arabic}/u;

function fixArabicTabs(text) {
  // أزل التبويب الزائد بين حرفين عربيين فقط — لا تلمس التبويب قبل الأرقام/Latin
  return text.replace(
    /(\p{Script=Arabic})\t+(?=\p{Script=Arabic})/gu,
    "$1",
  );
}

function collapseArabicSpaces(text) {
  let out = text;
  for (let i = 0; i < 8; i++) {
    const next = out.replace(
      new RegExp(`(${AR.source})\\s+(?=${AR.source})`, "g"),
      "$1",
    );
    if (next === out) break;
    out = next;
  }
  return out;
}

function cleanLineForDoc(line, docId) {
  let s = fixArabicTabs(line);
  if (docId === "product-guide-ar") s = collapseArabicSpaces(s);
  return s;
}

function normalizeSpaces(s) {
  return s.replace(/[ \t]+/g, " ").trim();
}

function isSkip(line) {
  const t = line.trim();
  if (!t) return "empty";
  if (/^[–-]$/.test(t)) return true;
  if (/^-- \d+ of \d+ --$/.test(t)) return true;
  if (/^دليل الجودة\s*[–-]/.test(t)) return true;
  if (/صفحة\s*\d+\s*\/\s*\d+/.test(t)) return true;
  if (/^معمل وردة|^حلب\s*[–-]|^2026\s*صفحة/.test(t)) return true;
  if (/^WARDEH CABLES$/i.test(t)) return true;
  if (/^P R O D U C T/.test(t)) return true;
  if (/^T E C H N I C A L/.test(t)) return true;
  if (/^www\.wardehcables/i.test(t)) return true;
  if (/^021 9796/.test(t)) return true;
  if (/^دليل المنتجات\s*\|/.test(t)) return true;
  if (/^وردة للكابلات · الكتالوج/.test(t)) return true;
  if (/^وردة للكابالت\s*WARDEH/i.test(t)) return true;
  if (/^TECH P\.|^TECH PP\./.test(t)) return true;
  if (/^(\d{2}|0\d)$/i.test(t) && t.length <= 3) return true;
  if (/^SOLID COPPER|^STRANDED|^FLEXIBLE|^MULTICORE|^SINGLE CORE|^ROUND CONDUCTOR|^SECTOR|^ACSR|^PROJECT/i.test(t))
    return true;
  if (/^مقطع توضيحي$/i.test(t)) return true;
  return false;
}

function classifyHeading(line, docId) {
  const t = normalizeSpaces(line);
  if (docId === "quality-guide") {
    if (/^دليل الجودة لمعمل/.test(t)) return { type: "h1", text: t };
    if (/^القسم|^المالحق/.test(t)) return { type: "h2", text: t };
    if (/^❖/.test(t)) return { type: "h3", text: t.replace(/^❖\s*/, "") };
    if (/^وثائق نظام|^دور مراقبة|^بناء ً على/.test(t)) return { type: "h2", text: t };
    if (/^(أوال|ثانيا|ثالثا|رابعا|خامسا|سادسا)[:：]/.test(t))
      return { type: "h3", text: t };
    if (/^\d+\s*[-–.]\s*معايير|^\d+\s*[-–.]\s*مرحلة/.test(t))
      return { type: "h3", text: t };
  }
  if (docId === "product-guide-ar") {
    if (/^القوة تبدأ|^دليل منتجات كابلات وردة/i.test(t))
      return { type: "h1", text: t };
    if (/^\d{2}\s*\/\s*/.test(t)) return { type: "h2", text: t };
    if (/^عن وردة$|^كيف تقرأ|^الجودة تبدأ|^اختيار فني|^توريد حسب/.test(t))
      return { type: "h3", text: t };
    if (/^[A-Z][A-Z\s/()-]{8,}$/.test(t) && !/PVC/.test(t))
      return { type: "h4", text: t };
  }
  if (docId === "catalogue") {
    if (/^الكتالوج الفني|^لأسلاك والكابلات/.test(t)) return { type: "h1", text: t };
    if (/^دليل الكتالوج$/.test(t)) return { type: "h2", text: t };
    if (/·\s*0[1-9]/.test(t) && t.length < 120) return { type: "h2", text: t };
    if (/^طريقة قراءة|^التعبئة وطلب/.test(t)) return { type: "h2", text: t };
    if (/^\d+ من \d+ ·/.test(t)) return { type: "h3", text: t };
  }
  return null;
}

function isBullet(line) {
  const t = line.trim();
  return /^[•▪❖]/.test(t) || /^[-–]\s+/.test(t);
}

function bulletText(line) {
  return normalizeSpaces(line.replace(/^[•▪❖\-–]\s*/, ""));
}

function isProcedureRow(line) {
  return /\t(?:SOP-|Quality Guide)/.test(line);
}

function isTableRow(line) {
  const t = line.trim();
  if (!t) return false;
  if (isProcedureRow(line)) return true;
  const parts = t.split(/\t+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 3) return false;
  const nums = parts.filter((p) => /^[\d.,/]+$/.test(p));
  return nums.length >= 3;
}

function parseTableRow(line) {
  return line
    .split(/\t+/)
    .map((c) => normalizeSpaces(c))
    .filter(Boolean);
}

function isTableHeaderLine(line) {
  const t = normalizeSpaces(line);
  return (
    /المقطع|الموصل|عدد القلوب|المقطع الاسمي|قوة مقنّنة|قطر مم/.test(t) &&
    !isTableRow(line)
  );
}

function textToBlocks(raw, docId) {
  const lines = raw.split("\n");
  const blocks = [];
  let list = null;
  let table = null;

  function flushList() {
    if (list?.items.length) blocks.push(list);
    list = null;
  }

  function flushTable() {
    if (table?.rows.length) blocks.push(table);
    table = null;
  }

  for (const rawLine of lines) {
    const line = cleanLineForDoc(rawLine.replace(/\r$/, ""), docId);
    const skip = isSkip(line);
    if (skip === "empty") {
      flushList();
      flushTable();
      continue;
    }
    if (skip === true) continue;

    const heading = classifyHeading(line, docId);
    if (heading) {
      flushList();
      flushTable();
      blocks.push(heading);
      continue;
    }

    if (isProcedureRow(line)) {
      flushList();
      if (!table) {
        table = {
          type: "table",
          headers: ["اسم الإجراء", "الرمز"],
          rows: [],
        };
      }
      const [ar, code] = line.split(/\t+/);
      table.rows.push([normalizeSpaces(ar), normalizeSpaces(code)]);
      continue;
    }

    if (isTableRow(line)) {
      flushList();
      if (!table) table = { type: "table", headers: [], rows: [] };
      table.rows.push(parseTableRow(line));
      continue;
    }

    if (isTableHeaderLine(line)) {
      flushList();
      if (!table) table = { type: "table", headers: [], rows: [] };
      table.headers = parseTableRow(line.replace(/\t/g, " ") || line);
      if (table.headers.length === 1) {
        table.headers = normalizeSpaces(line).split(/\s{2,}/).filter(Boolean);
      }
      continue;
    }

    if (isBullet(line)) {
      flushTable();
      if (!list) list = { type: "ul", items: [] };
      list.items.push(bulletText(line));
      continue;
    }

    const p = normalizeSpaces(line);
    if (!p) continue;

    if (table && !table.rows.length && /^[A-Z]{2,}/.test(p) && p.length < 40) {
      continue;
    }

    flushList();
    flushTable();

    if (p.length < 90 && /:$/.test(p)) {
      blocks.push({ type: "h4", text: p });
    } else {
      blocks.push({ type: "p", text: p });
    }
  }

  flushList();
  flushTable();
  return dedupeBlocks(blocks);
}

function dedupeBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    const prev = out[out.length - 1];
    if (b.type === "p" && prev?.type === "p" && prev.text === b.text) continue;
    if (b.type === "table" && b.rows.length < 2 && !b.headers.length) continue;
    out.push(b);
  }
  return out;
}

const docs = [
  ["quality-guide", "quality-guide.txt"],
  ["product-guide-ar", "product-guide-ar.txt"],
  ["catalogue", "catalogue.txt"],
];

for (const [id, file] of docs) {
  const raw = fs.readFileSync(path.join(extractDir, file), "utf8");
  const blocks = textToBlocks(raw, id);
  fs.writeFileSync(
    path.join(outDir, `${id}.json`),
    JSON.stringify({ id, blocks }, null, 0),
  );
  console.log(id, blocks.length, "blocks");
}