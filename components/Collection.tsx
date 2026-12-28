import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Plus,
  ArrowUp,
  Phone,
  MapPin,
  Mail,
} from "lucide-react";
import {
  url,
  applications,
  company,
  zeroMedia,
  sectorShots,
  Product,
} from "../lib/config";
import { SocialLinks } from "./SocialLinks";
const info = [
  ["", ""],
  [
    "للشقق والفلل، حدّد مسارات الإنارة والمآخذ والأطوال المطلوبة لكل طابق.",
    "For homes and villas, list lighting and socket runs by floor.",
  ],
  [
    "للمكاتب والمتاجر، اجمع احتياجات الإنارة والتجهيزات حسب كل مساحة.",
    "For offices and retail, group lighting and equipment runs by space.",
  ],
  [
    "للمعامل وخطوط الإنتاج، أرفق مواصفات المعدات وبيئة التمديد.",
    "For factories, include machine specifications and installation conditions.",
  ],
];
export function Applications({
  en,
  only = 0,
  items = [],
}: {
  en: boolean;
  only?: number;
  items?: Product[];
}) {
  return (
    <div className={"uses " + (only ? "singleUse" : "")}>
      {[1, 2, 3]
        .filter((i) => !only || only === i)
        .map((i) => {
          return (
            <Link
              key={i}
              className="use"
              href={url(en, only ? 3 : 1) + "?sector=" + i}
            >
              <div className={"shot shot" + i + " mediaFrame"}>
                <img
                  src={sectorShots[i]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="useBody">
                <div className="useHead">
                  <span>0{i}</span>
                  <h3>{applications[i][+en]}</h3>
                </div>
                <p>{info[i][+en]}</p>
                <strong>
                  {only
                    ? en
                      ? "Request a quote"
                      : "اطلب عرض سعر"
                    : en
                      ? "Explore application"
                      : "استكشف الاستخدام"}
                  <ArrowRight className="arrow" />
                </strong>
              </div>
            </Link>
          );
        })}
    </div>
  );
}
export function Story({ en }: { en: boolean }) {
  const t = (ar: string, eng: string) => (en ? eng : ar);
  return (
    <div className="feature companyBand showcaseBleed showcaseBleed--split">
      <div className="spools mediaFrame" />
      <div className="copy">
        <div className="eyebrow">
          {t("عن وردة　 /　 حلب، سوريا", "OUR STORY　 /　 ALEPPO, SYRIA")}
        </div>
        <h2>{t("وردة للكابلات", "Wardeh Cables")}</h2>
        <p>
          {t(
            "من تمديدات شقّة إلى تجهيز خطّ إنتاج، يبدأ طلب الكابل بفهم المكان الذي سيعمل فيه. نراجع معك جدول الكميات ومواصفات المشروع، ونرتّب المطلوب حسب نوع الكابل وطوله.",
            "From wiring an apartment to fitting out a production line, a cable order starts with its surroundings. We review your specifications and organise quantities by cable type and length.",
          )}
        </p>
        <Link className="btn" href={url(en, 2)}>
          {t("تعرّف على وردة", "About Wardeh")}
          <ArrowRight className="arrow" />
        </Link>
      </div>
    </div>
  );
}
export function Planner({
  en,
  initial = 1,
}: {
  en: boolean;
  initial?: number;
}) {
  const t = (ar: string, eng: string) => (en ? eng : ar);
  const [sector, select] = useState(initial),
    [length, len] = useState(""),
    [runs, num] = useState("1");
  const total = Math.round(Number(length) * Number(runs) * 100) / 100;
  return (
    <div className="feature planner" id="plan">
      <div>
        <div className="eyebrow">{t("تجهيز الطلب", "PROJECT PLANNER")}</div>
        <h2>{t("كم متراً تحتاج؟", "How much cable?")}</h2>
        <p>
          {t(
            "أدخل طول المسار وعدد المسارات المتساوية. نضيف المجموع إلى طلب عرض السعر لتراجعه قبل الإرسال.",
            "Enter the length of one run and the number of equal runs. Review the total in your quote request before sending.",
          )}
        </p>
        <small>
          {t(
            "المجموع لا يشمل الهدر أو الاحتياطي. اعتمد المواصفات الواردة في مخطط مشروعك.",
            "The total excludes waste and spare length. Use the specifications in your project plans.",
          )}
        </small>
      </div>
      <form
        className="estimate"
        onSubmit={(e) => {
          e.preventDefault();
          location.assign(
            url(en, 3) +
              "?sector=" +
              sector +
              "&meters=" +
              length +
              "&runs=" +
              runs,
          );
        }}
      >
        <div className="choices">
          {[1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={sector === i}
              onClick={() => select(i)}
            >
              {applications[i][+en]}
            </button>
          ))}
        </div>
        <div className="inputs">
          <label>
            {t("طول المسار بالمتر", "Length (m)")}
            <input
              required
              type="number"
              min=".01"
              step=".01"
              max="1000000"
              placeholder="100"
              value={length}
              onChange={(e) => len(e.target.value)}
            />
          </label>
          <label>
            {t("عدد المسارات", "Runs")}
            <input
              required
              type="number"
              min="1"
              max="10000"
              value={runs}
              onChange={(e) => num(e.target.value)}
            />
          </label>
        </div>
        <div className="result">
          <span>{t("الطول الإجمالي", "Total length")}</span>
          <output>
            {total > 0 ? total.toLocaleString("en-US") : "—"} {t("متر", "m")}
          </output>
        </div>
        <button className="btn">
          {t("متابعة طلب السعر", "Continue to quote")}
          <ArrowRight className="arrow" />
        </button>
      </form>
    </div>
  );
}
export function Questions({ en }: { en: boolean }) {
  const questions = en
    ? [
        [
          "What should I include in my enquiry?",
          "Include the application, cable specification, lengths and delivery city. You can attach a bill of quantities once WhatsApp opens.",
        ],
        [
          "Can I include several cable types?",
          "Yes. Put each specification on a separate line in the details field, followed by the length in metres.",
        ],
        [
          "Does the 3D model represent every cable?",
          "The model illustrates an armoured three-core cable. Construction, insulation and core count depend on the selected specification.",
        ],
        [
          "When will my request be sent?",
          "The form opens a draft in WhatsApp. Check the details and press Send there to share your request with Wardeh.",
        ],
      ]
    : [
        [
          "ماذا أرفق مع طلب السعر؟",
          "اذكر مجال الاستخدام والمواصفات والأطوال ومدينة التسليم. يمكنك إرفاق جدول الكميات بعد فتح واتساب.",
        ],
        [
          "هل يمكن طلب أكثر من نوع كابل؟",
          "نعم، اكتب مواصفات كل نوع في سطر منفصل ضمن تفاصيل المشروع، وأضف الطول المطلوب بالمتر أمام كل نوع.",
        ],
        [
          "هل يطابق المجسّم جميع كابلات وردة؟",
          "يعرض المجسّم مثالاً لكابل مدرّع بثلاث نوى. يختلف تركيب الكابل ونوع العزل وعدد النوى بحسب المواصفات المطلوبة.",
        ],
        [
          "متى يصل طلبي إلى فريق وردة؟",
          "يفتح النموذج مسوّدة رسالة في واتساب. راجع التفاصيل واضغط إرسال داخل واتساب ليصل الطلب إلى الفريق.",
        ],
      ];
  return (
    <div className="feature questions">
      <div>
        <div className="eyebrow">{en ? "BEFORE YOU ORDER" : "قبل الطلب"}</div>
        <h2>{en ? "Common questions" : "أسئلة شائعة"}</h2>
      </div>
      <div>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
export function End({ en }: { en: boolean }) {
  return (
    <footer>
      <div className="endTop">
        <div className="footerBrand">
          <b dir="ltr">
            WARDEH <span>CABLES</span>
          </b>
          <small>
            <MapPin />
            {en ? "Aleppo, Syria" : "حلب، سوريا"}
          </small>
          <SocialLinks en={en} />
        </div>
        <nav className="footerNav" aria-label={en ? "Site links" : "روابط الموقع"}>
          {(en
            ? [
                "Home",
                "Products",
                "About us",
                "Catalogue",
                "Documents",
                "Contact",
                "Inside the cable",
              ]
            : [
                "الرئيسية",
                "المنتجات",
                "عن وردة",
                "الكتالوج",
                "الوثائق",
                "تواصل معنا",
                "داخل الكابل",
              ]
          ).map((l, i) => (
            <Link key={i} href={url(en, [0, 1, 2, 9, 6, 3, 5][i])}>
              {l}
            </Link>
          ))}
        </nav>
        <div className="footerContact">
          <a href={"tel:+" + company.phone} dir="ltr">
            <Phone />
            +963 944 620 502
          </a>
          <a href={"mailto:" + company.email} dir="ltr">
            <Mail />
            {company.email}
          </a>
          <Link href={url(en, 3)} className="footerQuote">
            {en ? "Request a quote" : "اطلب عرض سعر"}
            <ArrowRight className="arrow" />
          </Link>
        </div>
      </div>
      <div className="endBottom">
        <div className="endCreditWrap">
          <p className="endCredit">
            <span className="endCreditText">
              {en ? "Website by" : "الموقع من تطوير شركة"}
            </span>
            <a
              className="endCreditLogo"
              href={zeroMedia.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                en
                  ? "Zero Media on Instagram"
                  : "Zero Media على إنستغرام"
              }
            >
              <img
                className="zmGold"
                src={zeroMedia.logoGold}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <img
                className="zmBlack"
                src={zeroMedia.logoDark}
                alt="Zero Media"
                loading="lazy"
                decoding="async"
              />
            </a>
          </p>
        </div>
        <div className="endBottomBar">
          <small>© {new Date().getFullYear()} Wardeh Cables</small>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            {en ? "Back to top" : "العودة للأعلى"}
            <ArrowUp />
          </button>
        </div>
      </div>
    </footer>
  );
}
