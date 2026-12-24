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
  function paint() {
    const img = frame(index());
    if (img.complete && img.naturalWidth) {
      ctx.clearRect(0, 0, 800, 800);
      ctx.drawImage(img, 0, 0, 800, 800);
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
