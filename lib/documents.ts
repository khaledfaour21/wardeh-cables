export type WardehDocument = {
  page: number;
  slug: string;
  file: string;
  downloadName: { ar: string; en: string };
  eyebrow: { ar: string; en: string };
  title: { ar: string; en: string };
  lead: { ar: string; en: string };
  points: { ar: string[]; en: string[] };
  accent: "copper" | "slate" | "ember";
};

export const documentHubPage = 6;
export const cataloguePortalPage = 9;
export const catalogueReadPage = 10;

export const wardehDocuments: WardehDocument[] = [
  {
    page: 7,
    slug: "quality-guide",
    file: "/documents/quality-guide.pdf",
    downloadName: {
      ar: "وردة-دليل-الجودة.pdf",
      en: "Wardeh-Quality-Guide.pdf",
    },
    eyebrow: { ar: "ضمان الجودة", en: "QUALITY ASSURANCE" },
    title: { ar: "دليل الجودة", en: "Quality guide" },
    lead: {
      ar: "معايير الفحص والاعتماد التي نلتزم بها في إنتاج كابلات وردة — من المواد الخام حتى التسليم.",
      en: "Inspection and certification standards behind every Wardeh cable — from raw materials through delivery.",
    },
    points: {
      ar: [
        "إجراءات مراقبة الجودة في خط الإنتاج",
        "اختبارات كهربائية وميكانيكية معتمدة",
        "توثيق الدفعات والمطابقة للمواصفات",
      ],
      en: [
        "In-line quality control procedures",
        "Electrical and mechanical test protocols",
        "Batch documentation and spec compliance",
      ],
    },
    accent: "copper",
  },
  {
    page: 8,
    slug: "product-guide",
    file: "/documents/product-guide-ar.pdf",
    downloadName: {
      ar: "وردة-دليل-المنتجات.pdf",
      en: "Wardeh-Product-Guide-AR.pdf",
    },
    eyebrow: { ar: "دليل المنتجات", en: "PRODUCT GUIDE" },
    title: { ar: "دليل منتجات وردة", en: "Wardeh product guide" },
    lead: {
      ar: "مرجع عربي مفصّل لعائلات الكابلات ومجالات الاستخدام والمواصفات الفنية — لاختيار الكابل المناسب لمشروعك.",
      en: "Detailed Arabic reference for cable families, applications and technical data — to choose the right cable for your project.",
    },
    points: {
      ar: [
        "تصنيف حسب الاستخدام: سكني، تجاري، صناعي",
        "جداول المقاطع والجهد وعدد النوى",
        "إرشادات التركيب والتخزين",
      ],
      en: [
        "Residential, commercial and industrial ranges",
        "Cross-section, voltage and core tables",
        "Installation and storage notes",
      ],
    },
    accent: "slate",
  },
  {
    page: catalogueReadPage,
    slug: "catalogue",
    file: "/documents/catalogue.pdf",
    downloadName: {
      ar: "وردة-كتالوج-الكابلات.pdf",
      en: "Wardeh-Cables-Catalogue.pdf",
    },
    eyebrow: { ar: "الكتالوج", en: "CATALOGUE" },
    title: { ar: "كتالوج الكابلات", en: "Cables catalogue" },
    lead: {
      ar: "عرض مرئي لمحفظة منتجات وردة — للمشاركة مع فريق المشروع أو أصحاب القرار.",
      en: "A visual portfolio of Wardeh products — ready to share with your project team or stakeholders.",
    },
    points: {
      ar: [
        "لمحة عن الشركة وقدرات التصنيع",
        "منتجات مميّزة مع صور ومواصفات",
        "مناسب للعروض والمناقصات",
      ],
      en: [
        "Company overview and manufacturing scope",
        "Featured products with imagery and specs",
        "Ideal for tenders and client presentations",
      ],
    },
    accent: "ember",
  },
];

export const libraryDocuments = wardehDocuments.filter(
  (d) => d.slug !== "catalogue",
);

export const catalogueDocument = wardehDocuments.find(
  (d) => d.slug === "catalogue",
)!;

export function documentByPage(page: number) {
  return wardehDocuments.find((d) => d.page === page);
}