import { useEffect, useState, useRef } from "react";
import { RotateCcw, RotateCw, Layers } from "lucide-react";
import { WireBackdropGraphic } from "./WireBackdrop";
type Engine = { act: (op: number | string) => void; dispose: () => void };
const parts = [
  [
    "الغلاف الخارجي",
    "Outer jacket",
    "يحمي الطبقات الداخلية من الاحتكاك أثناء التمديد.",
    "Shields the inner layers from abrasion during installation.",
  ],
  [
    "الطبقة المعدنية",
    "Metal armour",
    "تُحيط بالنوى لحمايتها من الإجهاد الميكانيكي في هذا النموذج.",
    "Surrounds the cores to provide mechanical protection in this model.",
  ],
  [
    "العزل",
    "Insulation",
    "يفصل كل موصل كهربائياً عن الموصلات المجاورة.",
    "Electrically separates each conductor from its neighbours.",
  ],
  [
    "الموصل النحاسي",
    "Copper conductor",
    "تتجمّع شعيرات النحاس لتشكّل مسار التيار داخل الكابل.",
    "Fine copper strands form a path for current through the cable.",
  ],
];
export default function Studio({
  en,
  cta,
  wireBg,
}: {
  en: boolean;
  cta: React.ReactNode;
  wireBg?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    model = useRef<Engine | null>(null);
  const [live, toggleLive] = useState(false),
    [gpu, available] = useState(false);
  const [status, setStatus] = useState("loading"),
    [active, set] = useState(0),
    [open, split] = useState(false);
  useEffect(() => {
    let stopped = false;
    setStatus("loading");
    split(false);
    const probe = document.createElement("canvas").getContext("webgl2");
    available(Boolean(probe));
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    const mount = async () => {
      const holder = ref.current!;
      let canvas = document.createElement("canvas");
      const insert = () => {
        canvas.setAttribute(
          "aria-label",
          en ? "Interactive cable" : "مجسّم كابل تفاعلي",
        );
        holder.prepend(canvas);
      };
      insert();
      try {
        if (!live) {
          canvas.className = "cycles";
          const engine = await import("../lib/turn");
          if (stopped) return;
          model.current = engine.mount(canvas);
          setStatus("ready");
          return;
        }
        canvas.className = "";
        const engine = await import("../lib/model");
        if (stopped) return;
        model.current = engine.mount(canvas);
      } catch {
        const engine = await import("../lib/fallback");
        if (stopped) return;
        canvas.remove();
        canvas = document.createElement("canvas");
        insert();
        model.current = engine.mount(canvas);
      }
      setStatus("ready");
    };
    mount().catch(() => {
      if (!stopped) setStatus("error");
    });
    return () => {
      stopped = true;
      model.current?.dispose();
      model.current = null;
      ref.current?.querySelector("canvas")?.remove();
    };
  }, [en, live]);
  const ready = status === "ready";
  return (
    <div id="studio">
      <div className="story">
        <div className="eyebrow">
          {en ? "ILLUSTRATIVE 3D MODEL" : "نموذج توضيحي ثلاثي الأبعاد"}
        </div>
        <h2>{en ? "Inside the cable" : "داخل الكابل"}</h2>
        <p>
          {en
            ? "Drag to rotate the cable or separate its layers to see how it fits together."
            : "اسحب لتدوير الكابل، أو افصل طبقاته لتشاهد تركيبه."}
        </p>
        {parts.map((p, i) => (
          <button
            key={i}
            aria-expanded={active === i}
            className={"part " + (active === i ? "selected" : "")}
            onClick={() => {
              model.current?.act((i - active) * 0.7);
              set(i);
            }}
          >
            <b>0{i + 1}</b>
            <span>
              {p[+en]}
              <small>{p[2 + +en]}</small>
            </span>
          </button>
        ))}
        <div className="studioLinks">
          {cta}
          {gpu && (
            <button onClick={() => toggleLive(!live)}>
              {live
                ? en
                  ? "Studio lighting"
                  : "إضاءة الاستوديو"
                : en
                  ? "Free 3D rotation"
                  : "دوران حرّ 3D"}
            </button>
          )}
        </div>
      </div>
      <div ref={ref} className="viewer">
        {wireBg && (
          <div className="viewerWireBg" aria-hidden>
            <WireBackdropGraphic prefix="viewerWire" />
          </div>
        )}
        <div className="orbit pointer-events-none" />
        {!ready && (
          <span className="absolute inset-0 grid place-items-center">
            {status === "error"
              ? en
                ? "Reload to retry"
                : "أعد تحميل الصفحة للمحاولة"
              : en
                ? "Loading…"
                : "جارٍ التحميل…"}
          </span>
        )}
        <div className="controls">
          <button
            disabled={!ready}
            aria-label={en ? "Rotate left" : "تدوير لليسار"}
            onClick={() => model.current?.act(-1)}
          >
            <RotateCcw />
          </button>
          <button
            id="split"
            disabled={!ready}
            aria-pressed={open}
            onClick={() => {
              model.current?.act("split");
              split(!open);
            }}
          >
            <Layers />
            {open
              ? en
                ? "Assemble"
                : "تجميع"
              : en
                ? "Explode view"
                : "فصل الطبقات"}
          </button>
          <button
            disabled={!ready}
            aria-label={en ? "Rotate right" : "تدوير لليمين"}
            onClick={() => model.current?.act(1)}
          >
            <RotateCw />
          </button>
        </div>
      </div>
    </div>
  );
}
