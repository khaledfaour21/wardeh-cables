/** Interconnected copper-line mesh — visible site-wide behind content. */
function meshLines(w: number, h: number, cols: number, rows: number) {
  const lines: string[] = [];
  const xs = Array.from({ length: cols }, (_, i) => (i / (cols - 1)) * w);
  const ys = Array.from({ length: rows }, (_, i) => (i / (rows - 1)) * h);
  const jitter = (n: number) => n + (Math.sin(n * 12.989) % 1) * 28 - 14;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const x1 = jitter(xs[c]);
      const y1 = jitter(ys[r]);
      const x2 = jitter(xs[c + 1]);
      const y2 = jitter(ys[r]);
      lines.push(`M${x1},${y1} L${x2},${y2}`);
    }
  }
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows - 1; r++) {
      const x1 = jitter(xs[c]);
      const y1 = jitter(ys[r]);
      const x2 = jitter(xs[c]);
      const y2 = jitter(ys[r + 1]);
      lines.push(`M${x1},${y1} L${x2},${y2}`);
    }
  }
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      if ((r + c) % 2 === 0) {
        lines.push(
          `M${jitter(xs[c])},${jitter(ys[r])} L${jitter(xs[c + 1])},${jitter(ys[r + 1])}`,
        );
      } else {
        lines.push(
          `M${jitter(xs[c + 1])},${jitter(ys[r])} L${jitter(xs[c])},${jitter(ys[r + 1])}`,
        );
      }
    }
  }
  return lines;
}

const mesh = meshLines(1600, 1000, 14, 9);
const arcs = [
  "M-40,180 C280,40 520,320 820,120 S1320,40 1680,220",
  "M0,880 C340,720 580,980 900,760 S1280,540 1640,680",
  "M1200,-80 C1080,200 1240,380 1160,560 S960,820 1020,1040",
];

export function WireBackdropGraphic({ prefix = "wire" }: { prefix?: string }) {
  const copper = `${prefix}Copper`;
  const glow = `${prefix}Glow`;
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={copper} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a65a28" />
          <stop offset="45%" stopColor="#e8a85c" />
          <stop offset="100%" stopColor="#7a4520" />
        </linearGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#d4894a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill={`url(#${glow})`} />
      <g className="wireMesh">
        {mesh.map((d, i) => (
          <path key={`m${i}`} d={d} pathLength={1} />
        ))}
      </g>
      <g className="wireArcs">
        {arcs.map((d, i) => (
          <path
            key={`a${i}`}
            d={d}
            pathLength={1}
            style={{ animationDelay: `${i * -12}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

export default function WireBackdrop() {
  return (
    <div className="wireBackdrop" aria-hidden>
      <WireBackdropGraphic />
    </div>
  );
}