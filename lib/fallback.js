export function mount(canvas) {
  const holder = canvas.parentElement,
    ctx = canvas.getContext("2d");
  const metal = [
      "#4d210f",
      "#aa5329",
      "#fb9e55",
      "#ffe8bd",
      "#ce5927",
      "#8a3512",
      "#ed8c46",
      "#ffca8c",
      "#772914",
    ],
    gold = [
      "#65370d",
      "#ecad47",
      "#fff3c4",
      "#ca7f24",
      "#7c4311",
      "#ffdb77",
      "#aa6717",
    ],
    black = [
      "#0c0d10",
      "#25282c",
      "#484b50",
      "#27292d",
      "#101114",
      "#070708",
      "#181a20",
      "#37383c",
      "#131417",
    ],
    silver = [
      "#252629",
      "#898886",
      "#ebedf0",
      "#77797c",
      "#33353a",
      "#c7c7c6",
      "#383a3f",
    ];
  let a = -2.62,
    p = 0.5,
    spread = 0,
    goal = 0,
    frame,
    drag;
  function draw() {
    const w = canvas.width,
      h = canvas.height,
      F = Math.min(w / 9.8, h / 9.1) / (1 + 0.16 * spread),
      c = Math.cos(p),
      s = Math.sin(p),
      tau = Math.PI * 2;
    ctx.resetTransform();
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w * 0.5, h * 0.51);
    ctx.scale(F, F);
    ctx.rotate(
      (document.documentElement.dir === "rtl" ? 1 : -1) * 0.79,
    );
    function gradient(x, r, colors) {
      let g = ctx.createLinearGradient(x - r, 0, x + r, 0);
      colors.forEach((color, i) =>
        g.addColorStop(i / (colors.length - 1), color),
      );
      return g;
    }
    function cyl(x, z, start, end, r, col, face) {
      let y = -end * c + z * s,
        b = -start * c + z * s;
      ctx.fillStyle = gradient(x, r, col);
      ctx.beginPath();
      ctx.ellipse(x, b, r, r * s, 0, 0, Math.PI);
      ctx.lineTo(x - r, y);
      ctx.ellipse(x, y, r, r * s, 0, Math.PI, tau);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * s, 0, 0, tau);
      ctx.fillStyle = typeof face === "string" ? face : gradient(x, r, face);
      ctx.fill();
      ctx.strokeStyle = "#fff5";
      ctx.lineWidth = Math.min(r * 0.045, 0.009);
      ctx.stroke();
    }
    function ring(n, r) {
      return Array.from({ length: n }, (_, i) => [
        Math.cos(a + (i * tau) / n) * r,
        Math.sin(a + (i * tau) / n) * r,
      ]).sort((u, v) => u[1] - v[1]);
    }
    let top = -1.12 - spread * 1.65;
    cyl(0, 0, -20, top, 1.78, black, "#141519");
    for (let k of [0.19, 0.33])
      cyl(0, 0, top - k - 0.05, top - k, 1.786, gold, "#1c1b19");
    let stop = -0.46 - spread * 0.82;
    cyl(0, 0, top, stop, 1.56, black, "#464446");
    for (let [x, z] of ring(76, 1.58))
      if (z > 0) cyl(x, z, top, stop, 0.064, silver, "#ccc7bb");
    cyl(0, 0, stop, 0.13 - spread * 0.24, 1.49, black, "#25262a");
    let palette = [
      [
        "#53340a",
        "#dc8e17",
        "#ffda69",
        "#f9ad29",
        "#c77008",
        "#80420a",
        "#f3a626",
      ],
      [
        "#0d1e28",
        "#235475",
        "#5996bd",
        "#1a4b70",
        "#102939",
        "#071219",
        "#32658c",
      ],
      [
        "#371814",
        "#81351e",
        "#cf7840",
        "#a24421",
        "#662614",
        "#37120d",
        "#9a472b",
      ],
    ];
    palette = [
      [
        "#170e09",
        "#51372b",
        "#967060",
        "#422d21",
        "#22130d",
        "#160e0b",
        "#493328",
      ],
      black,
      [
        "#141518",
        "#393839",
        "#676466",
        "#403d3c",
        "#201f20",
        "#101112",
        "#353232",
      ],
    ];
    let cores = Array.from({ length: 3 }, (_, i) => [
      Math.cos(a + (i * tau) / 3) * 0.76,
      Math.sin(a + (i * tau) / 3) * 0.76,
      i,
    ]).sort((u, v) => u[1] - v[1]);
    for (let [x, z, i] of cores) {
      let end = [2.27, 2.87, 1.84][i] + spread * 0.51;
      cyl(x, z, 0.13 + spread * 0.19, end, 0.644, palette[i], palette[i][3]);
      let wires = [];
      for (let j = -3; j <= 3; j++)
        for (let k = -3; k <= 3; k++)
          if (Math.abs(j + k) <= 3) {
            let X = 0.149 * (j + k * 0.5),
              Z = 0.129 * k;
            wires.push([
              x + X * Math.cos(a) - Z * Math.sin(a),
              z + Z * Math.cos(a) + X * Math.sin(a),
            ]);
          }
      for (let [u, v] of wires.sort((m, n) => m[1] - n[1]))
        cyl(
          u,
          v,
          end + spread * 0.48,
          end + 1.6 + spread * 0.48,
          0.074,
          metal,
          ["#b16035", "#ffcb96", "#e6945f"],
        );
    }
  }
  function size() {
    if (!holder.clientWidth) return;
    canvas.width = holder.clientWidth * 2;
    canvas.height = holder.clientHeight * 2;
    draw();
  }
  const observer = new ResizeObserver(size);
  observer.observe(holder);
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const sign = document.documentElement.dir === "rtl" ? -1 : 1;
    a += sign * (e.clientX - drag[0]) * 0.013;
    p = Math.max(0.11, Math.min(1.12, p + (drag[1] - e.clientY) * 0.005));
    drag = [e.clientX, e.clientY];
    draw();
  };
  function tick() {
    spread += (goal - spread) * 0.17;
    if (Math.abs(goal - spread) < 0.01) spread = goal;
    draw();
    if (goal !== spread) frame = requestAnimationFrame(tick);
  }
  const act = (x) => {
    if (x === "split") {
      goal = +!goal;
      cancelAnimationFrame(frame);
      tick();
    } else {
      a += x * 0.52;
      draw();
    }
  };
  size();
  return {
    act,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
    },
  };
}
