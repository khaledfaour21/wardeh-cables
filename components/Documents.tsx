import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import {
  documentHubPage,
  wardehDocuments,
  WardehDocument,
} from "../lib/documents";
import { url } from "../lib/config";
import { contentForSlug } from "../lib/document-content";
import { DocumentContent } from "./DocumentContent";

const icons = [ShieldCheck, BookOpen, FileText];

export function DocumentHub({ en }: { en: boolean }) {
  const t = (ar: string, eng: string) => (en ? eng : ar);
  const path = (page: number) => url(en, page);

  return (
    <section className="docHub">
      <div className="docReveal">
        <div className="eyebrow">{t("مكتبة وردة", "WARDEH LIBRARY")}</div>
        <h2 className="docPageTitle">
          {t("الوثائق", "Documents")}
          <br />
          <em>{t("والمراجع الفنية.", "& technical references.")}</em>
        </h2>
        <p className="docLead">
          {t(
            "اقرأ محتوى الأدلة والكتالوجات مباشرة في الصفحة، أو نزّل نسخة PDF أصلية لمشاركتها مع فريق المشروع.",
            "Read guides and catalogues on the page, or download the original PDF for your project team.",
          )}
        </p>
      </div>
      <div className="docCards">
        {wardehDocuments.map((doc, i) => {
          const Icon = icons[i] ?? FileText;
          return (
            <Link
              key={doc.slug}
              href={path(doc.page)}
              className={"docCard docCard--" + doc.accent}
            >
              <span className="docCardIcon" aria-hidden>
                <Icon />
              </span>
              <div className="docCardMeta">
                <span className="eyebrow">{doc.eyebrow[en ? "en" : "ar"]}</span>
                <h3>{doc.title[en ? "en" : "ar"]}</h3>
                <p>{doc.lead[en ? "en" : "ar"]}</p>
              </div>
              <span className="docCardCta">
                {t("فتح الوثيقة", "Open document")}
                <ArrowRight className="arrow" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function DocumentViewer({
  en,
  doc,
}: {
  en: boolean;
  doc: WardehDocument;
}) {
  const t = (ar: string, eng: string) => (en ? eng : ar);
  const hub = url(en, documentHubPage);
  const download = doc.file;
  const fileName = doc.downloadName[en ? "en" : "ar"];
  const content = contentForSlug(doc.slug);

  return (
    <section className={"docView docView--" + doc.accent}>
      <div className="docReadHead docReveal">
        <Link href={hub} className="docBack">
          {t("كل الوثائق", "All documents")}
          <ArrowRight className="arrow" aria-hidden />
        </Link>
        <div className="docReadTop">
          <div className="docReadIntro">
            <div className="eyebrow">{doc.eyebrow[en ? "en" : "ar"]}</div>
            <h2 className="docReadTitle">{doc.title[en ? "en" : "ar"]}</h2>
            <p className="docLead">{doc.lead[en ? "en" : "ar"]}</p>
          </div>
          <a
            className="btn docDownloadBtn"
            href={download}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Download aria-hidden />
            {t("تنزيل PDF", "Download PDF")}
          </a>
        </div>
      </div>
      <article className="docReadBody docReveal" dir="rtl" lang="ar">
        {content ? (
          <DocumentContent blocks={content.blocks} />
        ) : (
          <p className="docP">
            {t("تعذّر تحميل المحتوى.", "Unable to load document content.")}
          </p>
        )}
      </article>
    </section>
  );
}