export function sketch(i: number) {
  let paths = "";
  function line(points: string) {
    paths += '<path d="' + points + '"/>';
  }
  function block(x: number, y: number, w: number, h: number) {
    let r = w * 0.46;
    line(
      "M" +
        x +
        " " +
        y +
        "l" +
        w +
        " " +
        -r +
        "v" +
        h +
        "l-" +
        w +
        " " +
        r +
        "z m0 0l-" +
        r +
        " " +
        -r * 0.5 +
        "l" +
        w +
        " " +
        -r +
        "l" +
        r +
        " " +
        r * 0.5 +
        "m-" +
        (r + w) +
        " " +
        r * 0.5 +
        "v" +
        h +
        "l" +
        r +
        " " +
        r * 0.5,
    );
    for (let j = 7; j < h; j += 7)
      line(
        "M" +
          (x - r) +
          " " +
          (y + j - r * 0.5) +
          "l" +
          r +
          " " +
          r * 0.5 +
          "l" +
          w +
          " " +
          -r,
      );
    for (let j = 8; j < w; j += 8)
      line("M" + (x + j) + " " + (y - 0.46 * j) + "v" + h);
  }
  if (i === 1) {
    block(153, 134, 150, 53);
    block(190, 83, 86, 41);
    line("M34 199l137-64 71 33 119-56M52 208l132-61M72 214l128-60");
  }
  if (i === 2) {
    block(252, 103, 65, 95);
    block(174, 70, 72, 150);
    block(114, 139, 57, 82);
  }
  if (i === 3) {
    block(252, 61, 20, 106);
    block(216, 46, 19, 108);
    block(166, 144, 150, 56);
    for (let j = 0; j < 4; j++)
      line(
        "M" +
          (72 + j * 27) +
          " " +
          (143 + j * 6) +
          "v-35l27 41 148-69 -27-41 -148 69",
      );
  }
  return (
    '<svg viewBox="0 0 390 246" fill="none" stroke="currentColor" stroke-width=".95">' +
    paths +
    "</svg>"
  );
}
