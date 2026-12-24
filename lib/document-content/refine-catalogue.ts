import type { DocBlock, DocumentContent } from "./types";
import catalogueJson from "./catalogue.json";
import { polishArabic } from "./polish";
import { catalogueIntro } from "./catalogue-intro";

const HEADERS_SOLID = [
  "المقطع (مم²)",
  "الموصل",
  "مقاومة DC عند 20°م (أوم/كم)",
  "مقاومة AC عند 70°م (أوم/كم)",
  "القطر (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_FLEX_WIRE = [
  "المقطع (مم²)",
  "قطر الشعيرة الأقصى (مم)",
  "مقاومة DC عند 20°م (أوم/كم)",
  "مقاومة AC عند 70°م (أوم/كم)",
  "القطر (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_POWER_CU = [
  "عدد القلوب",
  "المقطع (مم²)",
  "مقاومة DC عند 20°م (أوم/كم)",
  "مقاومة AC عند 70°م (أوم/كم)",
  "قطر الكابل (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_POWER_AL = [
  "عدد القلوب",
  "المقطع (مم²)",
  "الشكل",
  "مقاومة DC عند 20°م (أوم/كم)",
  "مقاومة AC عند 70°م (أوم/كم)",
  "قطر الكابل (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_ACSR_DIN = [
  "المقطع الاسمي",
  "ألمنيوم (قطر مم × عدد)",
  "فولاذ (قطر مم × عدد)",
  "مقاومة DC عند 20°م (أوم/كم)",
  "قوة مقنّنة (كيلونيوتن)",
  "القطر (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_ACSR_BRITISH = [
  "الاسم",
  "المقطع الإجمالي (مم²)",
  "ألمنيوم (قطر مم × عدد)",
  "فولاذ (قطر مم × عدد)",
  "مقاومة DC عند 20°م (أوم/كم)",
  "قوة مقنّنة (كيلونيوتن)",
  "القطر (مم)",
  "الكتلة (كغ/كم)",
];

const HEADERS_PROJECT = ["الخاصية", "دفتر الشروط · 400/51"];

const PROJECT_SHEET_BLOCKS: DocBlock[] = [
  { type: "h3", text: "ACSR 400/51" },
  {
    type: "table",
    headers: HEADERS_PROJECT,
    rows: [
      ["المرجع في جدول الصنف", "DIN 48204"],
      ["الألمنيوم", "54 × Ø3.05 مم"],
      ["الفولاذ المجلفن", "7 × Ø3.05 مم"],
      ["القطر الخارجي", "27.5 مم"],
      ["مقاومة DC عند 20°م", "0.07327 أوم/كم"],
      ["قوة القطع الدنيا", "124.2 kN"],
      ["الكتلة في الجدول", "1.52 كغ/م"],
      [
        "التشحيم",
        "وفق نص دفتر الشروط؛ يُحسم نطاق تطبيق الطبقتين مع الجهة المشترية.",
      ],
    ],
  },
  {
    type: "p",
    text: "المصدر: دفتر الشركة السورية للكهرباء (ص 13 من الملف)؛ شرط التشحيم في ص 11.",
  },
  {
    type: "p",
    text: "لا يُستبدل مقاس 50/380 بمقاس 400/51 حتى لو تطابق عدد الشعيرات. مواصفة التوريد والفحوصات ونطاق التشحيم تُحدَّد تعاقدياً.",
  },
];

const SECTION_INTRO: Record<string, DocBlock[]> = {
  "01": [
    { type: "h3", text: "نحاس مصمت ومجدول" },
    {
      type: "p",
      text: "موصل مدوّر بقلب واحد وعزل PVC، جهد التشغيل 450/750 فولت",
    },
  ],
  "02": [
    { type: "h3", text: "سلك مرن معزول" },
    {
      type: "p",
      text: "سلك نحاسي مرن معزول بـ PVC، جهد التشغيل 450/750 فولت",
    },
  ],
  "03": [
    {
      type: "p",
      text: "كابلات نحاس مرنة غير مسلّحة للتوصيل — موصل نحاسي مرن، عزل PVC وغلاف PVC، جهد التشغيل 0.6/1 كيلوفولت. البيانات التالية مقسّمة على ثلاثة جداول حسب عدد القلوب.",
    },
  ],
  "04": [
    { type: "h3", text: "كابل ألمنيوم غير مسلّح" },
    {
      type: "p",
      text: "المقطع لكل قلب، عزل PVC وغلاف PVC، جهد 0.6/1 كيلوفولت",
    },
  ],
  "05": [
    { type: "h3", text: "ألمنيوم مقوّى بالفولاذ (ACSR)" },
    {
      type: "p",
      text: "سلسلة المقاسات الألمانية (DIN)، مرجع البناء BS EN 50182",
    },
  ],
  "06": [
    {
      type: "p",
      text: "مثال على متطلبات التوريد للمشاريع الخاصة. معايير القبول النهائية تُثبت في دفتر المشروع.",
    },
    ...PROJECT_SHEET_BLOCKS,
  ],
};

function splitGluedCell(cell: string): string[] {
  const t = cell.trim();
  const shapeNum = t.match(/^(مدوّر|سكتور|مصمت|مجدول)([\d.]+)$/);
  if (shapeNum) return [shapeNum[1], shapeNum[2]];
  const arNum = t.match(/^([\u0600-\u06FF]+)([\d./]+)$/);
  if (arNum && arNum[1].length <= 12) return [arNum[1], arNum[2]];
  return [t];
}

function repairTableRows(rows: string[][]): string[][] {
  return rows.map((row) => row.flatMap((cell) => splitGluedCell(cell)));
}

function normalizeSectionTitle(title: string): string {
  return polishArabic(
    title.replace(/كابالت/g, "كابلات").replace(/الموصالت/g, "الموصلات"),
  );
}

/** رقم القسم من العنوان الخام (… · 01) أو المعروض (01. …) */
function sectionIndex(title: string): string | null {
  const t = normalizeSectionTitle(title);
  const tail = t.match(/·\s*(\d{1,2})$/);
  if (tail) return tail[1].padStart(2, "0");
  const head = t.match(/^(\d{1,2})\.\s/);
  if (head) return head[1].padStart(2, "0");
  return null;
}

/** عرض الكتالوج: 01. أسلاك التمديدات */
function catalogueSectionLabel(title: string): string {
  const t = normalizeSectionTitle(title);
  const tail = t.match(/^(.+?)\s*·\s*(\d{1,2})$/);
  if (tail) {
    return `${tail[2].padStart(2, "0")}. ${tail[1].trim()}`;
  }
  if (/^\d{1,2}\.\s/.test(t)) {
    const head = t.match(/^(\d{1,2})\.\s*(.+)$/);
    if (head) return `${head[1].padStart(2, "0")}. ${head[2].trim()}`;
  }
  return t;
}

function headersForTable(
  section: string,
  colCount: number,
  firstRow: string[],
): string[] {
  const sectionKey = normalizeSectionTitle(section);

  if (sectionKey.includes("ورقة مشروع")) return HEADERS_PROJECT;

  if (sectionKey.includes("أسلاك التمديدات") && colCount === 6) {
    return HEADERS_SOLID;
  }
  if (sectionKey.includes("أسلاك مرنة") && colCount === 6) {
    return HEADERS_FLEX_WIRE;
  }
  if (sectionKey.includes("كابلات القدرة المرنة") && colCount === 6) {
    return HEADERS_POWER_CU;
  }
  if (sectionKey.includes("كابلات القدرة بالألمنيوم") && colCount === 7) {
    return HEADERS_POWER_AL;
  }
  if (sectionKey.includes("الموصلات الهوائية")) {
    const name = firstRow[0] ?? "";
    if (/^[A-Z][A-Z0-9]*$/.test(name) || colCount === 8) {
      return HEADERS_ACSR_BRITISH;
    }
    if (colCount === 7 || /\d+\s*\/\s*\d+/.test(name)) {
      return HEADERS_ACSR_DIN;
    }
  }

  return [];
}

function polishBlock(block: DocBlock): DocBlock {
  if (block.type === "table") {
    const rows = repairTableRows(block.rows).map((row) =>
      row.map(polishArabic),
    );
    return {
      ...block,
      headers: block.headers.map(polishArabic),
      rows,
    };
  }
  if (block.type === "ul") {
    return { ...block, items: block.items.map(polishArabic) };
  }
  if ("text" in block) {
    return { ...block, text: polishArabic(block.text) };
  }
  return block;
}

function keepTechnicalBlock(block: DocBlock): boolean {
  if (block.type === "h2" && (block.text.includes("· 0") || block.text.includes("ورقة مشروع")))
    return true;
  if (block.type === "h3" && /^\d+ من \d+/.test(block.text)) return true;
  if (block.type === "table" && block.rows.length >= 2) return true;
  if (block.type === "p" && /^مثال على متطلبات/.test(block.text)) {
    return false;
  }
  if (
    block.type === "p" &&
    (/^المقاومة عند/.test(block.text) ||
      /^السكتور هنا/.test(block.text) ||
      /^يُعتمد عدد الشعيرات/.test(block.text))
  ) {
    return true;
  }
  if (block.type === "h3" && block.text.includes("السلسلة البريطانية")) {
    return true;
  }
  if (
    block.type === "p" &&
    block.text.includes("الأسماء الفنية الشائعة للسلسلة البريطانية")
  ) {
    return true;
  }
  return false;
}

function packagingBlocks(): DocBlock[] {
  return [
    { type: "h2", text: "07. التعبئة وطلب التوريد" },
    { type: "h3", text: "من عينة المعمل إلى بطاقة المنتج" },
    {
      type: "p",
      text: "تُحدَّد طريقة التعبئة ومواصفات البكرة لكل صنف وطول طلب. بكرة خشبية مطبوعة باسم وردة — الهوية المعتمدة على تعبئة وردة.",
    },
    { type: "h3", text: "أرسل هذه البيانات مع طلب عرض السعر" },
    {
      type: "ul",
      items: [
        "نوع الكابل، المقطع الاسمي، عدد القلوب، وجهد التشغيل.",
        "الكمية الإجمالية وطول كل ربطة أو بكرة.",
        "المعيار الخاص بالمشروع ومتطلبات الاختبار والشحن.",
        "أي شرط خاص بالبنية أو الوسم أو الوقاية من التآكل.",
      ],
    },
    {
      type: "figures",
      items: [
        {
          src: "/images/catalogue/packaging-1.webp",
          alt: "بكرة خشبية مطبوعة باسم وردة وتعبئة الكابل — كما في الكتالوج",
          caption: "بكرة خشبية وتعبئة الكابل",
        },
        {
          src: "/images/catalogue/packaging-2.webp",
          alt: "الهوية على التعبئة وبطاقة بيانات المنتج",
          caption: "الهوية وبطاقة بيانات المنتج",
        },
      ],
    },
    {
      type: "p",
      text: "حلب، المدينة الصناعية في الشيخ نجّار — كابلات وردة.",
    },
  ];
}

function introForSection(sectionKey: string): DocBlock[] {
  const idx = sectionIndex(sectionKey);
  return idx ? (SECTION_INTRO[idx] ?? []) : [];
}

function copperPowerPartLead(h3: string): string {
  const base =
    "موصل نحاسي مرن، عزل PVC وغلاف PVC، جهد التشغيل 0.6/1 كيلوفولت.";
  const m = h3.match(/^(\d+)\s*من\s*(\d+)/);
  if (!m) return base;
  const part = Number(m[1]);
  const tails: Record<number, string> = {
    1: " الجدول يضم أحادي القلب (1×) من 4 حتى 630 مم²، مع ثنائي القلب (2×) حتى 4 مم².",
    2: " الجدول يضم ثنائي القلب (2×) والثلاثي (3×) والرباعي (4×) بمقاطع التوزيع.",
    3: " الجدول يضم الرباعي (4×) بالمقاطع الكبيرة والخماسي (5×) حتى 70 مم².",
  };
  return base + (tails[part] ?? "");
}

export function buildCatalogue(): DocumentContent {
  const raw = (catalogueJson as DocumentContent).blocks.map(polishBlock);
  const technical: DocBlock[] = [];
  let currentSection = "";
  let lastSectionHeading = "";
  let britishSeriesBlocks: DocBlock[] = [];

  const FLEX_WIRE_NOTE =
    "يُعتمد عدد الشعيرات وقطرها واختبار المقاومة لكل مقطع على حدة. قطر الشعيرة الأقصى لا يحدّد وحده وصفة السحب أو عدد الشعيرات.";

  function pushBritishPending() {
    if (britishSeriesBlocks.length) {
      technical.push(...britishSeriesBlocks);
      britishSeriesBlocks = [];
    }
  }

  for (const block of raw) {
    if (!keepTechnicalBlock(block)) continue;

    if (
      block.type === "p" &&
      /بهذا الجدول ليس هو|دفتر الشروط السوري\. راجع/.test(block.text)
    ) {
      continue;
    }

    if (block.type === "h2" && block.text.includes("·")) {
      pushBritishPending();
      const sectionKey = normalizeSectionTitle(block.text);
      currentSection = sectionKey;
      if (sectionKey !== lastSectionHeading) {
        lastSectionHeading = sectionKey;
        technical.push({
          type: "h2",
          text: catalogueSectionLabel(sectionKey),
        });
        const intro = introForSection(sectionKey);
        if (intro.length) technical.push(...intro);
      }
      continue;
    }

    if (block.type === "h3" && block.text.includes("السلسلة البريطانية")) {
      pushBritishPending();
      britishSeriesBlocks.push(block);
      continue;
    }

    if (
      block.type === "p" &&
      block.text.includes("الأسماء الفنية الشائعة للسلسلة البريطانية")
    ) {
      britishSeriesBlocks.push(block);
      continue;
    }

    if (block.type === "table") {
      const rows = repairTableRows(block.rows).map((row) =>
        row.map(polishArabic),
      );
      const colCount = rows[0]?.length ?? 0;
      const headers = headersForTable(currentSection, colCount, rows[0] ?? []);
      const tableBlock: DocBlock = {
        type: "table",
        headers: headers.length === colCount ? headers : [],
        rows,
      };

      if (britishSeriesBlocks.length) {
        britishSeriesBlocks.push(tableBlock);
        pushBritishPending();
      } else {
        technical.push(tableBlock);
      }
      continue;
    }

    if (
      block.type === "h2" &&
      /التعبئة وطلب التوريد\s*·\s*0?7/.test(block.text)
    ) {
      break;
    }

    if (block.type === "h3" && /^\d+ من \d+/.test(block.text)) {
      const title = polishArabic(block.text);
      technical.push({ type: "h3", text: title });
      if (/كابل نحاس مرن/.test(title) && sectionIndex(currentSection) === "03") {
        technical.push({ type: "p", text: copperPowerPartLead(title) });
      }
      continue;
    }

    if (
      block.type === "p" &&
      (/^المقاومة عند/.test(block.text) ||
        /^السكتور هنا/.test(block.text) ||
        /^يُعتمد عدد الشعيرات/.test(block.text))
    ) {
      const text = /^يُعتمد عدد الشعيرات/.test(block.text)
        ? FLEX_WIRE_NOTE
        : polishArabic(block.text);
      const note: DocBlock = { type: "p", text };
      if (britishSeriesBlocks.length) britishSeriesBlocks.push(note);
      else technical.push(note);
      continue;
    }

    technical.push(block);
  }

  pushBritishPending();

  const body = [...catalogueIntro, ...technical, ...packagingBlocks()];
  return { id: "catalogue", blocks: dedupeAdjacent(body) };
}

function dedupeAdjacent(blocks: DocBlock[]): DocBlock[] {
  const out: DocBlock[] = [];
  for (const b of blocks) {
    const prev = out[out.length - 1];
    if (b.type === "p" && prev?.type === "p" && prev.text === b.text) {
      continue;
    }
    if (b.type === "h2" && prev?.type === "h2" && prev.text === b.text) {
      continue;
    }
    out.push(b);
  }
  return out;
}