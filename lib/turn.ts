// Each frame is a separate Cycles render of the 3D geometry under fixed lights.
export function mount(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!,
    cache = new Map<number, HTMLImageElement>();
  canvas.width = canvas.height = 800;
  let angle = 0,
    spread = 0,
    last: number | undefined,
    dead = false;
  let paintRaf = 0;
  const rtl = () => document.documentElement.dir === "rtl";
  const index = () => (((Math.round(angle) % 24) + 24) % 24) + spread;
  function frame(i: number) {
    let image = cache.get(i);
    if (!image) {
      image = new Image();
      image.onload = () => {
        if (!dead && i === index()) paint();
      };
      image.src = "/turn/" + String(i).padStart(2, "0") + ".webp";
      cache.set(i, image);
    }
    return image;
  }
  /** Matches `.orbit` hub (50% × 49%) — focal point on exposed conductors in frame 00. */
  const HUB_X = 0.5;
  const HUB_Y = 0.49;
  const FOCUS_NX = 0.37;
  const FOCUS_NY = 0.33;

  function paint() {
    const img = frame(index());
    if (img.complete && img.naturalWidth) {
      const cw = 800;
      const ch = 800;
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      const hubX = cw * HUB_X;
      const hubY = ch * HUB_Y;
      let scale = Math.min(cw / nw, ch / nh);
      const maxScale = scale * 1.1;
      let w = nw * scale;
      let h = nh * scale;
      let x = hubX - FOCUS_NX * w;
      let y = hubY - FOCUS_NY * h;
      const bleed = () => {
        if (x > 0) x = 0;
        if (y + h < ch) y = ch - h;
      };
      bleed();
      let drift = Math.hypot(x + FOCUS_NX * w - hubX, y + FOCUS_NY * h - hubY);
      if (drift > 32 && scale < maxScale) {
        scale = Math.min(maxScale, scale * 1.05);
        w = nw * scale;
        h = nh * scale;
        x = hubX - FOCUS_NX * w;
        y = hubY - FOCUS_NY * h;
        bleed();
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, x, y, w, h);
    }
    for (const j of [-1, 1]) frame(((index() + 24 + j) % 24) + spread);
  }
  function schedulePaint() {
    cancelAnimationFrame(paintRaf);
    paintRaf = requestAnimationFrame(paint);
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    last = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (last === undefined) return;
    const sign = rtl() ? -1 : 1;
    angle += (sign * (e.clientX - last) * 24) / canvas.clientWidth;
    last = e.clientX;
    schedulePaint();
  };
  canvas.onlostpointercapture = () => {
    last = undefined;
  };
  paint();
  return {
    act(op: number | string) {
      if (op === "split") spread = 24 - spread;
      else angle += Number(op) * 2;
      paint();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(paintRaf);
      cache.clear();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
    },
  };
}
