import { useState } from "react";
import Head from "next/head";
import { Product, applications, preview } from "../lib/config";
const blank: Product = {
  id: "",
  ar: "",
  en: "",
  sector: 1,
  material: "",
  cores: "",
  area: "",
  voltage: "",
  image: "",
};
const fields = {
  id: "رمز المنتج",
  ar: "الاسم بالعربية",
  en: "الاسم بالإنكليزية",
  material: "مادة الموصل",
  cores: "عدد النوى",
  area: "مساحة المقطع مع الوحدة",
  voltage: "الجهد مع الوحدة",
};
export default function Admin() {
  const [key, token] = useState(""),
    [rows, setRows] = useState<Product[] | null>(null),
    [draft, edit] = useState(blank),
    [editing, existing] = useState(false),
    [message, note] = useState(""),
    [busy, wait] = useState(false),
    [upload, setFile] = useState<File | null>(null),
    [revision, bump] = useState(0);
  function reset(p = blank) {
    edit(p);
    existing(p !== blank);
    setFile(null);
    bump((n) => n + 1);
  }
  async function send(method: string, body: Record<string, unknown>) {
    wait(true);
    note("");
    try {
      if (method === "PUT" && upload) {
        if (upload.size > 4194304) throw Error("الحد الأقصى للصورة 4 ميغابايت");
        body.upload = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result).split(",")[1]);
          r.onerror = () => reject(Error("تعذّر فتح الملف"));
          r.readAsDataURL(upload);
        });
      }
      const response = await fetch("/api/products/", {
        method,
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "تعذّر حفظ البيانات");
      setRows(result.products);
      reset();
      note(
        method === "PUT"
          ? "تم حفظ المنتج"
          : method === "DELETE"
            ? "تم حذف المنتج"
            : "",
      );
    } catch (e) {
      note(e instanceof Error ? e.message : "تعذّر الاتصال");
    } finally {
      wait(false);
    }
  }
  return (
    <main dir="rtl" className="mx-auto max-w-6xl px-5 py-12">
      <Head>
        <title>إدارة منتجات وردة</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <h2>إدارة منتجات وردة</h2>
        <a className="text-lg" href="/products/">
          عرض الدليل ←
        </a>
        {rows && (
          <button
            onClick={() => {
              token("");
              setRows(null);
              note("");
              reset();
            }}
          >
            خروج
          </button>
        )}
      </div>
      <p role="status">{message}</p>
      {preview ? (
        <p>لوحة الإدارة متاحة على خادم الموقع الكامل.</p>
      ) : !rows ? (
        <form
          className="mx-auto max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            send("POST", { login: true });
          }}
        >
          <label>
            رمز الإدارة
            <input
              type="password"
              autoComplete="current-password"
              required
              value={key}
              onChange={(e) => token(e.target.value)}
            />
          </label>
          <button className="btn" disabled={busy}>
            دخول
          </button>
        </form>
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="flex justify-between">
              <strong>المنتجات ({rows.length})</strong>
              <button
                onClick={() => {
                  reset();
                  note("");
                }}
              >
                ＋ منتج جديد
              </button>
            </div>
            {rows.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 py-5"
              >
                <span>
                  {p.ar} · {p.id}
                </span>
                <button
                  onClick={() => {
                    reset(p);
                    note("");
                  }}
                >
                  تعديل
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    if (confirm("حذف " + p.ar + "؟"))
                      send("DELETE", { id: p.id });
                  }}
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
          <form
            key={revision}
            onSubmit={(e) => {
              e.preventDefault();
              send("PUT", { product: draft, create: !editing });
            }}
          >
            <h3 className="mb-6 text-2xl font-bold">
              {editing ? "تعديل المنتج" : "إضافة منتج"}
            </h3>
            {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
              <label key={k}>
                {fields[k]}
                <input
                  maxLength={k === "id" ? 60 : 120}
                  required={["id", "ar", "en"].includes(k)}
                  disabled={editing && k === "id"}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              الاستخدام
              <select
                value={draft.sector}
                onChange={(e) =>
                  edit({ ...draft, sector: Number(e.target.value) })
                }
              >
                {applications.slice(1).map((v, i) => (
                  <option key={i} value={i + 1}>
                    {v[0]}
                  </option>
                ))}
              </select>
            </label>
            {draft.image && (
              <button
                type="button"
                onClick={() => edit({ ...draft, image: "" })}
              >
                إزالة الصورة الحالية
              </button>
            )}
            <label>
              صورة المنتج
              <input
                accept="image/png,image/webp,image/jpeg"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
            <button disabled={busy} className="btn">
              {busy ? "جارٍ الحفظ…" : "حفظ ونشر"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
