import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Box,
  Building2,
  Factory,
  Home,
  Mail,
  Menu,
  Moon,
  Sun,
  X,
  Image as Picture,
} from "lucide-react";
import {
  applications,
  company,
  preview,
  Product,
  url,
  ViewProps,
} from "../lib/config";
import { Applications, Story, Questions, End, Planner } from "./Collection";
import { SocialLinks } from "./SocialLinks";
import catalog from "../lib/catalog.json";
import Studio from "./Studio";
import WireBackdrop from "./WireBackdrop";
import { CataloguePortal, DocumentHub, DocumentViewer } from "./Documents";
import {
  cataloguePortalPage,
  documentByPage,
  documentHubPage,
} from "../lib/documents";

const Arrow = () => <ArrowRight className="arrow" aria-hidden />;
export default function Website({ en, page }: ViewProps) {
  const t = (a: string, b: string) => (en ? b : a);
  const nav = en
    ? [
        "Home",
        "Products",
        "About us",
        "Contact",
        "Product details",
        "Inside the cable",
        "Documents",
        "Quality guide",
        "Product guide",
        "Catalogue",
        "Technical catalogue",
      ]
    : [
        "الرئيسية",
        "المنتجات",
        "عن وردة",
        "تواصل معنا",
        "تفاصيل المنتج",
        "داخل الكابل",
        "الوثائق",
        "دليل الجودة",
        "دليل المنتجات",
        "الكتالوج",
        "الكتالوج الفني",
      ];
  const router = useRouter(),
    [menu, toggle] = useState(false),
    [light, setLight] = useState(false),
    [products, update] = useState<Product[]>(catalog.products);
  const [failed, fail] = useState(false),
    [loaded, finish] = useState(preview);
  const sector = [1, 2, 3].includes(Number(router.query.sector))
    ? Number(router.query.sector)
    : 0;
  const selected = products.find((p) => p.id === router.query.id);
  const quote = t("اطلب عرض سعر", "Request a quote"),
    browse = t("تصفّح المنتجات", "Explore products");
  const path = (i: number) => url(en, i);
  const query = (i: number, code?: string) =>
    "?sector=" + i + (code ? "&id=" + encodeURIComponent(code) : "");
  useEffect(() => {
    const html = document.documentElement;
    html.lang = en ? "en" : "ar";
    html.dir = en ? "ltr" : "rtl";
    setLight(html.classList.contains("light"));
    toggle(false);
    const esc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [en, page]);
  useEffect(() => {
    if (preview || ![0, 1, 3, 4].includes(page)) return;
    const controller = new AbortController();
    fetch("/api/products/", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        update(data.products);
        fail(false);
        finish(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          fail(true);
          finish(true);
        }
      });
    return () => controller.abort();
  }, [page]);
  function change() {
    const value = !light;
    setLight(value);
    document.documentElement.classList.toggle("light", value);
    try {
      localStorage.setItem("wardeh-theme", value ? "light" : "dark");
    } catch {}
  }
  const cta = (title: string, i: number, params = "", cls = "") => (
    <Link href={path(i) + params} className={"btn " + cls}>
      {title}
      <Arrow />
    </Link>
  );
  const badge = (label: string) => <div className="eyebrow">{label}</div>;
  const label = failed
    ? t("تعذّر تحميل المنتجات", "Unable to load products")
    : !loaded
      ? t("جارٍ التحميل…", "Loading…")
      : t("منتجات وردة", "WARDEH CABLES");
  const empty = t("حسب مجال الاستخدام", "BY APPLICATION");
  const meters = Number(router.query.meters),
    runs = Number(router.query.runs);
  const draft =
    meters > 0 &&
    meters <= 1e6 &&
    runs > 0 &&
    runs <= 1e4 &&
    Number.isInteger(runs)
      ? t("عدد المسارات × طول المسار بالمتر", "Runs × length in metres") +
        "\n" +
        runs +
        " × " +
        meters +
        " = " +
        Math.round(meters * runs * 100) / 100 +
        " m\n"
      : "";
  const display = products.filter((p) => !sector || sector === p.sector);
  const productLabel = selected?.[en ? "en" : "ar"];
  const navPage =
    page === 4
      ? 1
      : page >= 7 && page <= 8
        ? documentHubPage
        : page === 10
          ? cataloguePortalPage
          : page;
  const activeDoc = documentByPage(page);
  return (
    <div
      data-view={page}
      className="siteShell"
      dir={en ? "ltr" : "rtl"}
      lang={en ? "en" : "ar"}
    >
      <WireBackdrop />
      <Head>
        <title>
          {nav[page]} | {t("وردة للكابلات", "Wardeh Cables")}
        </title>
        <meta
          name="description"
          content={t(
            "استكشف كابلات وردة للاستخدام السكني والتجاري والصناعي في حلب، واطلب عرض سعر لمشروعك.",
            "Explore residential, commercial and industrial cables from Wardeh in Aleppo, Syria.",
          )}
        />
        <link rel="canonical" href={company.origin + path(page)} />
        {[false, true].map((l) => (
          <link
            key={String(l)}
            rel="alternate"
            hrefLang={l ? "en" : "ar"}
            href={company.origin + url(l, page)}
          />
        ))}
        {preview && <meta name="robots" content="noindex" />}
      </Head>
      <header className="siteHeader">
        <Link className="logo" href={path(0)} dir="ltr">
          <svg viewBox="0 0 60 60" aria-hidden>
            {[26, 22, 18].map((r) => (
              <ellipse
                key={r}
                cx="30"
                cy="30"
                rx={r}
                ry="27"
                stroke="var(--accent)"
                strokeWidth="2"
                fill="none"
              />
            ))}
            <path
              d="M20 30 25 21H35L40 30 35 39H25Z"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
            />
            <circle cx="30" cy="30" r="5" fill="#d34c22" />
          </svg>
          <span>
            WARDEH<small>CABLES</small>
          </span>
        </Link>
        <nav className={menu ? "open" : ""}>
          {[0, 1, 2, 6, 9, 3, 5].map((i) => (
            <Link
              key={i}
              href={path(i)}
              onClick={() => toggle(false)}
              aria-current={navPage === i ? "page" : undefined}
              className={navPage === i ? "active" : ""}
            >
              {nav[i]}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label={
              light
                ? t("الوضع الداكن", "Dark mode")
                : t("الوضع الفاتح", "Light mode")
            }
            onClick={change}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <Link
            className="language"
            href={{
              pathname: url(!en, page),
              query: {
                ...(sector ? { sector } : {}),
                ...(router.query.id ? { id: router.query.id } : {}),
              },
            }}
          >
            {t("EN", "عربي")}
          </Link>
          {cta(quote, 3)}
          <button
            className="hamb"
            aria-expanded={menu}
            aria-label={t("القائمة", "Menu")}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        {page === 0 && (
          <>
            <div className="stage">
              <div className="campaign" />
              <article>
                {badge(
                  t(
                    "وردة للكابلات　 /　 حلب، سوريا",
                    "WARDEH CABLES　 /　 ALEPPO, SYRIA",
                  ),
                )}
                <h1>
                  {t("القوّة تبدأ", "Power starts")}
                  <br />
                  <em>{t("من الداخل.", "within.")}</em>
                </h1>
                <p>
                  {t(
                    "كابلات للمنازل والمنشآت التجارية وخطوط الإنتاج. استكشف تركيب الكابل أو اختر حسب استخدامك.",
                    "Cables for homes, commercial spaces and production lines. Explore the layers or browse by application.",
                  )}
                </p>
                <div className="actions">
                  {cta(browse, 1)}
                  <Link className="explore" href={path(5)}>
                    <Box />
                    {t("استكشف الكابل", "Explore in")} <bdi>3D</bdi>
                  </Link>
                </div>
              </article>
            </div>
            <div className="sectors">
              <p className="sectorsLead">
                {t("اختر حسب الاستخدام", "Browse by application")}
              </p>
              <div className="sectorsRail">
                {[1, 2, 3].map((i) => {
                  const Icon = [Home, Building2, Factory][i - 1];
                  return (
                    <Link
                      href={path(1) + query(i)}
                      key={i}
                      className="sectorLink"
                    >
                      <span className="sectorIcon" aria-hidden>
                        <Icon />
                      </span>
                      <span className="sectorLabel">
                        {applications[i][+en]}
                      </span>
                      <Arrow />
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="collection">
              {badge(t("حلول وردة", "APPLICATIONS"))}
              <h2>{t("كابلات لمشروعك", "Cables for your project")}</h2>
              <Applications en={en} items={products} />
            </div>
            <div className="studioBlock cableShowcase">
              <Studio
                key={String(en)}
                en={en}
                wireBg
                cta={cta(t("عرض التجربة", "Open viewer"), 5)}
              />
            </div>
            <Story en={en} />
            <Planner en={en} />
            <Questions en={en} />
          </>
        )}
        {page === 5 && (
          <div className="studioBlock cableShowcase">
            <Studio
              key={String(en)}
              en={en}
              wireBg
              cta={cta(browse, 1)}
            />
          </div>
        )}
        {page === 1 && (
          <section>
            {badge(products.length || failed || !loaded ? label : empty)}
            <h2>{t("دليل المنتجات", "Product directory")}</h2>
            <div className="filters">
              {applications.map((s, i) => (
                <Link
                  key={i}
                  className={sector === i ? "chosen" : ""}
                  href={path(1) + (i ? query(i) : "")}
                >
                  {s[+en]}
                </Link>
              ))}
            </div>
            <div className="cards">
              {display.map((p) => (
                <Link
                  className="card"
                  key={p.id}
                  href={path(4) + query(p.sector, p.id)}
                >
                  {p.image ? (
                    <img
                      className="product-image mediaFrame"
                      alt={p[en ? "en" : "ar"]}
                      src={p.image}
                    />
                  ) : (
                    <div className="slot">
                      <Picture />
                    </div>
                  )}
                  <div className="row">
                    {p[en ? "en" : "ar"]}
                    <Arrow />
                  </div>
                </Link>
              ))}
            </div>
            {!display.length && loaded && !failed && (
              <Applications en={en} only={sector} />
            )}
          </section>
        )}
        {page === 4 && (
          <section>
            <div className="two">
              <div>
                {badge(
                  selected ? selected.id : failed || !loaded ? label : empty,
                )}
                <h2>{productLabel || nav[4]}</h2>
                {(en
                  ? [
                      "Conductor material",
                      "Core count",
                      "Cross section",
                      "Rated voltage",
                    ]
                  : ["مادة الموصل", "عدد النوى", "مساحة المقطع", "الجهد الاسمي"]
                ).map((s, i) => (
                  <div key={i} className="row spec">
                    {s}
                    <bdi>
                      {[
                        selected?.material,
                        selected?.cores,
                        selected?.area,
                        selected?.voltage,
                      ][i] || "—"}
                    </bdi>
                  </div>
                ))}
                <div className="actions">
                  {cta(quote, 3, query(sector, selected?.id))}
                  {cta(t("عودة", "Back"), 1, query(sector), "text")}
                </div>
              </div>
              <div className="slot mediaFrame">
                {selected?.image ? (
                  <img
                    className="size-full object-contain"
                    alt={productLabel}
                    src={selected.image}
                  />
                ) : (
                  <>
                    <Picture />
                    {t("صورة المنتج", "Product image")}
                  </>
                )}
              </div>
            </div>
          </section>
        )}
        {page === 2 && (
          <section>
            <div className="two">
              <div>
                {badge(t("عن وردة", "OUR STORY"))}
                <h2>
                  {t("من حلب إلى", "From Aleppo to")}
                  <br />
                  <em>{t("موقع مشروعك.", "your project.")}</em>
                </h2>
                <p>
                  {t(
                    "نساعد أصحاب المشاريع والمقاولين في اختيار الكابلات للأبنية السكنية والمنشآت التجارية والمصانع.",
                    "We help contractors and project owners choose cables for homes, commercial buildings and industrial facilities.",
                  )}
                </p>
                <p>
                  {t(
                    "تأسست وردة بهدف واضح: كابلات يعتمد عليها الفنيون والمقاولون — من اختيار المواصفات المناسبة إلى تسليم موثوق لمشروعك.",
                    "Wardeh was built on a simple mission: cable solutions professionals can rely on — from choosing the right specification to dependable delivery for your project.",
                  )}
                </p>
                <p>
                  {t(
                    "شاركنا طبيعة الاستخدام والأطوال المطلوبة. نراجع معك المواصفات ونوضّح الخيارات المتاحة قبل تأكيد الطلب.",
                    "Tell us about the application and lengths you need. We review the specifications and available options with you before you order.",
                  )}
                </p>
                <ul className="aboutPillars">
                  {(
                    en
                      ? [
                          [
                            "Quality you can verify",
                            "Products held to strict performance standards — no shortcuts on infrastructure.",
                          ],
                          [
                            "Fast turnaround",
                            "Responsive quoting and organised delivery for project timelines.",
                          ],
                          [
                            "Direct, personal service",
                            "Clear communication, honest pricing, and long-term relationships.",
                          ],
                        ]
                      : [
                          [
                            "منتجات بجودة يمكن التحقق منها",
                            "معايير أداء صارمة في الاختيار والتوريد — بلا اختصارات في البنية التحتية.",
                          ],
                          [
                            "سرعة في التجهيز والتسليم",
                            "استجابة سريعة لعروض الأسعار وتنظيم التوريد حسب جدول مشروعك.",
                          ],
                          [
                            "خدمة مباشرة وشخصية",
                            "تواصل واضح، أسعار شفافة، وشراكات طويلة الأمد مع العملاء.",
                          ],
                        ]
                  ).map(([title, body]) => (
                    <li key={title}>
                      <strong>{title}</strong>
                      <span>{body}</span>
                    </li>
                  ))}
                </ul>
                {cta(quote, 3)}
              </div>
              <div className="factoryPic mediaFrame" />
            </div>
          </section>
        )}
        {page === documentHubPage && <DocumentHub en={en} />}
        {page === cataloguePortalPage && <CataloguePortal en={en} />}
        {activeDoc && <DocumentViewer en={en} doc={activeDoc} />}
        {page === 3 && (
          <section>
            <div className="two">
              <div>
                {badge(t("تواصل معنا", "CONTACT"))}
                <h2>{quote}</h2>
                <p>
                  {t(
                    "أرسل تفاصيل المشروع لفريق وردة عبر واتساب، أو اتصل بنا مباشرة.",
                    "Share your project with Wardeh on WhatsApp or call us directly.",
                  )}
                </p>
                <a href={"tel:+" + company.phone} dir="ltr">
                  +963 944 620 502
                </a>
                <a href={"mailto:" + company.email} dir="ltr">
                  <Mail aria-hidden />
                  {company.email}
                </a>
                <p>{t("حلب، سوريا", "Aleppo, Syria")}</p>
                <SocialLinks en={en} />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fields = new FormData(e.currentTarget);
                  const lines = [
                    quote,
                    selected ? productLabel + " / " + selected.id : "",
                    ...Array.from(
                      fields,
                      ([key, value]) => key + " — " + value,
                    ),
                  ].filter(Boolean);
                  window.open(
                    "https://wa.me/" +
                      company.phone +
                      "?text=" +
                      encodeURIComponent(lines.join("\n")),
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
              >
                {selected && (
                  <strong className="mb-4 block">
                    {productLabel} · {selected.id}
                  </strong>
                )}
                <label>
                  {t("الاسم الكامل", "Full name")}
                  <input
                    name={t("الاسم", "Name")}
                    required
                    maxLength={80}
                    autoComplete="name"
                  />
                </label>
                <label>
                  {t("رقم الهاتف", "Phone")}
                  <input
                    name={t("الهاتف", "Phone")}
                    type="tel"
                    required
                    minLength={6}
                    maxLength={24}
                    autoComplete="tel"
                  />
                </label>
                <label>
                  {t("مجال الاستخدام", "Application")}
                  <select
                    key={sector}
                    name={t("المجال", "Application")}
                    defaultValue={applications[sector][+en]}
                  >
                    {applications.map((s, i) => (
                      <option
                        key={i}
                        value={i ? s[+en] : t("غير محدد", "Not specified")}
                      >
                        {i ? s[+en] : t("غير محدد", "Not specified")}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("تفاصيل المشروع والكمية", "Project details and quantity")}
                  <textarea
                    name={t("التفاصيل", "Details")}
                    required
                    key={draft}
                    defaultValue={draft}
                    maxLength={700}
                  />
                </label>
                <button className="btn">
                  {t("متابعة إلى واتساب", "Continue to WhatsApp")}
                  <Arrow />
                </button>
              </form>
            </div>
          </section>
        )}
        {page === 1 && <Planner key={sector} initial={sector || 1} en={en} />}
        {page === 2 && <Applications en={en} />}
        {(page === 2 || page === 3) && <Questions en={en} />}
      </main>
      <End en={en} />
    </div>
  );
}
