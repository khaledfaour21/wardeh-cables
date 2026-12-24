import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function mount(canvas) {
  const holder = canvas.parentElement;
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  gl.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  cam.position.z = 20;
  const pmrem = new T.PMREMGenerator(gl),
    room = new RoomEnvironment(),
    env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  scene.environmentIntensity = 1.3;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 0.85;
  const root = new T.Group(),
    cable = new T.Group();
  root.add(cable);
  scene.add(root);
  function mat(color, metalness, roughness) {
    return new T.MeshStandardMaterial({ color, metalness, roughness });
  }
  const black = mat(0x191a1d, 0.19, 0.41),
    gold = mat(0xe9a744, 0.81, 0.27),
    inside = mat(0x393a3e, 0.34, 0.59),
    cu = mat(0xef844d, 0.89, 0.25),
    silver = mat(0x939496, 0.85, 0.3);
  const layers = [];
  function rod(group, r, start, end, m, x = 0, z = 0, N = 80) {
    const edge = Math.min(0.027, r * 0.16);
    const geom = new T.LatheGeometry(
      [
        [0, start],
        [r - edge, start],
        [r, start + edge],
        ...Array.from({ length: r < 0.1 ? 16 : 1 }, (_, j) => [
          r,
          start +
            edge +
            ((end - start - 2 * edge) * (j + 1)) / (r < 0.1 ? 16 : 1),
        ]),
        [r - edge * 0.3, end - edge * 0.25],
        [r - edge, end],
        [0, end],
      ].map((v) => new T.Vector2(...v)),
      N,
    );
    if (r < 0.1) {
      const pos = geom.attributes.position;
      const twist = m === cu ? 0.83 : 0.22,
        origin = m === cu ? group.userData.origin : [0, 0];
      for (let j = 0; j < pos.count; j++) {
        const a = pos.getY(j) * twist,
          dx = x + pos.getX(j) - origin[0],
          dz = z + pos.getZ(j) - origin[1];
        pos.setXYZ(
          j,
          origin[0] + dx * Math.cos(a) - dz * Math.sin(a),
          pos.getY(j),
          origin[1] + dz * Math.cos(a) + dx * Math.sin(a),
        );
      }
      x = z = 0;
      geom.computeVertexNormals();
    }
    const obj = new T.Mesh(geom, m);
    obj.position.set(x, 0, z);
    group.add(obj);
  }
  function layer() {
    let g = new T.Group();
    layers.push(g);
    cable.add(g);
    return g;
  }
  let coat = layer();
  rod(coat, 1.69, -15, -1.05, black);
  for (let [a, b] of [
    [-1.31, -1.23],
    [-1.45, -1.42],
  ])
    rod(coat, 1.696, a, b, gold);
  const braid = layer();
  rod(braid, 1.55, -3, -0.32, inside);
  for (let i = 0; i < 90; i++) {
    let a = (i * Math.PI) / 45;
    rod(
      braid,
      0.052,
      -2.6,
      -0.33,
      silver,
      1.5 * Math.cos(a),
      1.5 * Math.sin(a),
      10,
    );
  }
  rod(layer(), 1.437, -2.1, 0.15, black);
  const wires = layer(),
    metal = layer();
  for (let i = 0; i < 3; i++) {
    let a = (i * Math.PI * 2) / 3 + 0.32,
      x = 0.738 * Math.cos(a),
      z = 0.738 * Math.sin(a),
      end = [2.19, 2.76, 1.87][i];
    rod(
      wires,
      0.624,
      -1.2,
      end,
      mat([0x163962, 0x642f1b, 0x525257][i], 0.11, 0.34),
      x,
      z,
    );
    metal.userData.origin = [x, z];
    for (let j = -3; j <= 3; j++)
      for (let k = -3; k <= 3; k++) {
        if (Math.abs(j + k) > 3) continue;
        rod(
          metal,
          0.072,
          end - 1.1,
          end + 1.58,
          cu,
          x + 0.144 * (j + k * 0.5),
          z + 0.125 * k,
          20,
        );
      }
  }
  for (let [x, y, z, v, c] of [
    [-4, 7, 5, 2.7, 0xffe9ce],
    [5, 1, -3, 4, 0xffc17c],
    [2, 6, 4, 1, 0xffffff],
  ]) {
    let l = new T.DirectionalLight(c, v);
    l.position.set(x, y, z);
    scene.add(l);
  }
  let angle = 2.94,
    pitch = 0.51,
    spread = 0,
    target = 0,
    old,
    frame = 0;
  function draw() {
    root.scale.setScalar(1 - 0.18 * spread);
    root.rotation.z =
      (document.documentElement.dir === "rtl" ? -1 : 1) * 0.84;
    root.rotation.x = pitch;
    root.rotation.order = "ZXY";
    cable.rotation.y = angle;
    layers.forEach((g, i) => (g.position.y = (i - 2.4) * spread * 0.72));
    gl.render(scene, cam);
  }
  function resize() {
    let w = holder.clientWidth,
      h = holder.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    let size = Math.max(4.25, (4.35 * h) / w);
    cam.left = (-size * w) / h;
    cam.right = (size * w) / h;
    cam.top = size;
    cam.bottom = -size;
    cam.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(holder);
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    old = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!old) return;
    const sign = document.documentElement.dir === "rtl" ? -1 : 1;
    angle += sign * (e.clientX - old[0]) * 0.013;
    pitch = T.MathUtils.clamp(pitch + (old[1] - e.clientY) * 0.006, 0.14, 1.3);
    old = [e.clientX, e.clientY];
    draw();
  };
  canvas.onlostpointercapture = () => (old = null);
  function animate() {
    spread += (target - spread) * 0.16;
    if (Math.abs(target - spread) < 0.01) spread = target;
    draw();
    if (spread !== target) frame = requestAnimationFrame(animate);
  }
  const act = (op) => {
    if (op === "split") {
      target = +!target;
      cancelAnimationFrame(frame);
      animate();
    } else {
      angle += Number(op) * 0.55;
      draw();
    }
  };
  resize();
  return {
    act,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      gl.dispose();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
    },
  };
}
