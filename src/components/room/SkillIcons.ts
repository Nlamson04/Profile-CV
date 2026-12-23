import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// A softbox reflected in a metal sphere. Every icon shares the same environment.
export function softbox() {
  const c =
    typeof document === "undefined"
      ? new OffscreenCanvas(256, 256)
      : document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx || !("createLinearGradient" in ctx))
    throw new Error("Missing 2D surface");
  const vertical = ctx.createLinearGradient(0, 0, 38, 256);
  for (const [k, color] of [
    [0, "#fff"],
    [0.19, "#f7fbff"],
    [0.4, "#c1d5f7"],
    [0.51, "#475983"],
    [0.6, "#6a7fab"],
    [0.8, "#bac7e5"],
    [1, "white"],
  ] as const)
    vertical.addColorStop(k, color);
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, 256, 256);
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-0.55);
  for (const x of [-95, -70, 74]) {
    const g = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
    g.addColorStop(0, "#ffffff00");
    g.addColorStop(0.35, "#ffffffeb");
    g.addColorStop(0.8, "#ffffff00");
    ctx.fillStyle = g;
    ctx.fillRect(x - 18, -180, 36, 360);
  }
  ctx.restore();
  const rim = ctx.createRadialGradient(128, 128, 90, 128, 128, 128);
  rim.addColorStop(0, "#ffffff00");
  rim.addColorStop(0.62, "#11132c52");
  rim.addColorStop(0.86, "#ffffffee");
  rim.addColorStop(1, "#c8dafb");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function models() {
  const texture = softbox();
  const finishes = new Map<string, T.MeshMatcapMaterial>();
  const groups = Array.from(
    { length: 6 },
    () => [] as T.Mesh<T.BufferGeometry, T.MeshMatcapMaterial>[],
  );
  const ice = "#7cddff",
    pearl = "#f5faff",
    indigo = "#8e99ff",
    pink = "#ff6285",
    azure = "#3192ff",
    mint = "#61f2d2";
  function add(
    i: number,
    geometry: T.BufferGeometry,
    col: string,
    x = 0,
    y = 0,
    z = 0,
  ) {
    if (!finishes.has(col))
      finishes.set(
        col,
        new T.MeshMatcapMaterial({ color: col, matcap: texture }),
      );
    const mesh = new T.Mesh(geometry, finishes.get(col)!);
    mesh.position.set(x, y, z);
    groups[i].push(mesh);
    return mesh;
  }
  const box = (
    i: number,
    col: string,
    w: number,
    h: number,
    d: number,
    x = 0,
    y = 0,
    z = 0,
    r = 0.054,
  ) => add(i, new RoundedBoxGeometry(w, h, d, 3, r), col, x, y, z);
  const ball = (
    i: number,
    col: string,
    r: number,
    x: number,
    y: number,
    z: number,
  ) => add(i, new T.SphereGeometry(r, 18, 14), col, x, y, z);
  // Faceted chevrons and slash.
  for (const side of [-1, 1]) {
    for (const up of [-1, 1])
      box(0, ice, 0.49, 0.16, 0.19, 0.475 * side, 0.123 * up).rotation.z =
        -up * side * 0.72;
  }
  box(0, pearl, 0.15, 1.06, 0.2).rotation.z = -0.3;

  // Browser with an overlapping dimensional pointer.
  box(1, indigo, 1.17, 0.93, 0.19, 0, 0.05, 0, 0.1);
  box(1, "#18386c", 1.04, 0.61, 0.045, 0, -0.035, 0.1);
  for (let j = 0; j < 3; j++)
    ball(1, j ? pearl : pink, 0.042, -0.4 + 0.129 * j, 0.395, 0.1);
  box(1, ice, 0.42, 0.056, 0.032, -0.209, 0.086, 0.14);
  box(1, pearl, 0.25, 0.056, 0.032, -0.293, -0.046, 0.14);
  const arrow = new T.Shape();
  arrow.moveTo(0, 0);
  for (const [x, y] of [
    [0.18, -0.59],
    [0.26, -0.4],
    [0.43, -0.61],
    [0.53, -0.527],
    [0.35, -0.313],
    [0.57, -0.29],
    [0, 0],
  ])
    arrow.lineTo(x, y);
  add(
    1,
    new T.ExtrudeGeometry(arrow, {
      depth: 0.075,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 3,
    }),
    pearl,
    0.06,
    0.095,
    0.2,
  );
  // Three rounded database platters.
  for (let i = 0; i < 3; i++) {
    const contour = [
      [0, -0.14],
      [0.41, -0.14],
      [0.455, -0.127],
      [0.48, -0.092],
      [0.48, 0.088],
      [0.46, 0.127],
      [0.42, 0.14],
      [0, 0.14],
    ];
    add(
      2,
      new T.LatheGeometry(
        contour.map(([x, y]) => new T.Vector2(x, y)),
        42,
      ),
      [azure, ice, mint][i],
      0,
      (i - 1) * 0.333,
    );
    ball(2, pearl, 0.041, 0.125, (i - 1) * 0.333, 0.469);
  }
  // A floating solid inside a wire cage.
  const solid = box(3, indigo, 0.64, 0.64, 0.64, 0, 0, 0, 0.105);
  solid.rotation.set(0.12, 0.14, 0.1);
  for (const a of [-0.448, 0.448])
    for (const b of [-0.448, 0.448]) {
      box(3, pearl, 0.942, 0.032, 0.032, 0, a, b);
      box(3, ice, 0.032, 0.942, 0.032, a, 0, b);
      box(3, pearl, 0.032, 0.032, 0.942, a, b, 0);
      for (const d of [-0.448, 0.448]) ball(3, pearl, 0.05, a, b, d);
    }
  // Cloud deployment and upload arrow.
  const cloud = new T.Shape();
  cloud.moveTo(-0.42, -0.235);
  cloud.bezierCurveTo(-0.77, -0.235, -0.79, 0.3, -0.415, 0.29);
  cloud.bezierCurveTo(-0.326, 0.71, 0.298, 0.71, 0.377, 0.249);
  cloud.bezierCurveTo(0.81, 0.264, 0.764, -0.235, 0.456, -0.235);
  cloud.closePath();
  add(
    4,
    new T.ExtrudeGeometry(cloud, {
      depth: 0.19,
      bevelSize: 0.04,
      bevelThickness: 0.05,
      bevelSegments: 5,
    }),
    ice,
    0,
    0,
    -0.12,
  );
  box(4, pearl, 0.142, 0.696, 0.163, 0, -0.224, 0.307);
  for (const j of [-1, 1])
    box(4, pearl, 0.378, 0.136, 0.161, 0.108 * j, 0.031, 0.307).rotation.z =
      -j * 0.77;

  // Layered nodes and connections of a small neural network.
  const nodes = [
    [-0.532, 0.344, -0.14],
    [-0.532, -0.33, 0.1],
    [-0.045, 0.555, 0.05],
    [0, 0, 0.235],
    [-0.02, -0.53, 0],
    [0.54, 0.288, 0.06],
    [0.54, -0.29, -0.13],
  ].map((v) => new T.Vector3(...v));
  for (const [i, j] of [
    [0, 2],
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 5],
    [3, 5],
    [3, 6],
    [4, 6],
    [2, 3],
    [3, 4],
  ]) {
    const delta = nodes[j].clone().sub(nodes[i]);
    const mid = nodes[i].clone().lerp(nodes[j], 0.5);
    const link = add(
      5,
      new T.CylinderGeometry(0.027, 0.027, delta.length(), 10),
      pearl,
      mid.x,
      mid.y,
      mid.z,
    );
    link.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      delta.normalize(),
    );
  }
  nodes.forEach((v, j) =>
    ball(
      5,
      j === 3 ? pearl : j > 4 ? pink : j < 2 ? ice : indigo,
      j === 3 ? 0.169 : 0.134,
      v.x,
      v.y,
      v.z,
    ),
  );
  // Parts of each icon never move independently. Bake their local transforms
  // and colours once so hover, selection and entrance need just six draws.
  const finish = new T.MeshMatcapMaterial({
    matcap: texture,
    vertexColors: true,
  });
  const icons = groups.map((parts) => {
    const geometries = parts.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry;
      if (geometry !== mesh.geometry) mesh.geometry.dispose();
      geometry.deleteAttribute("uv");
      geometry.applyMatrix4(mesh.matrix);
      const color = mesh.material.color;
      const colors = new Float32Array(geometry.attributes.position.count * 3);
      for (let j = 0; j < colors.length; j += 3) color.toArray(colors, j);
      geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
      return geometry;
    });
    const combined = mergeGeometries(geometries);
    geometries.forEach((geo) => geo.dispose());
    return new T.Mesh(combined, finish);
  });
  finishes.forEach((mat) => mat.dispose());
  return {
    icons,
    dispose() {
      icons.forEach((mesh) => mesh.geometry.dispose());
      finish.dispose();
      texture.dispose();
    },
  };
}

export function createGrid(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  ready: () => void,
  onLost: () => void,
) {
  let firstFrame = true;
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 2, -2, 0.1, 25);
  camera.position.z = 8;
  const set = models();
  scene.add(...set.icons);
  let visible = false,
    handle = 0,
    start = 0,
    previous = 0,
    selected = -1,
    hover = -1,
    tx = 0,
    ty = 0;
  const turns = set.icons.map(() => ({ x: 0, y: 0, scale: 0.5, jump: 0 }));
  function draw(now: number) {
    handle = 0;
    const dt = Math.min(0.05, (now - previous) / 1000),
      mix = 1 - Math.exp(-dt * 12);
    previous = now;
    let moving = false;
    set.icons.forEach((o, i) => {
      const a = turns[i],
        entered = T.MathUtils.smoothstep(now - start - i * 48, 0, 580);
      const over = hover === i,
        base = i === 3 ? -0.56 : -0.26;
      const x =
        (i === 3 ? 0.42 : i === 2 ? 0.28 : 0.14) + (over ? ty * 0.51 : 0);
      const y = base + (over ? tx * 0.82 : 0);
      const scale = over ? 1.2 : selected === i ? 1.1 : 0.94;
      a.x += (x - a.x) * mix;
      a.y += (y - a.y) * mix;
      a.scale += (scale - a.scale) * mix;
      a.jump = Math.max(0, a.jump - dt * 1.54);
      const k = Math.sin(Math.PI * a.jump);
      o.position.set(
        (i % 3) * 2 - 2,
        1 - 2 * Math.floor(i / 3) + 0.11 * k - 0.35 * (1 - entered),
        0,
      );
      o.rotation.set(
        a.x - 0.4 * k,
        a.y - 0.98 * (1 - entered) + k * 0.65,
        0.075 * k,
      );
      o.scale.setScalar(a.scale * (0.25 + 0.75 * entered));
      if (
        entered < 1 ||
        a.jump > 0 ||
        Math.abs(a.x - x) + Math.abs(a.y - y) + Math.abs(a.scale - scale) >
          0.001
      )
        moving = true;
    });
    gl.render(scene, camera);
    // Retain the SVG controls until a real frame has been submitted.
    if (firstFrame) {
      firstFrame = false;
      ready();
    }
    if (moving) wake();
  }
  function wake() {
    if (visible && !handle) handle = requestAnimationFrame(draw);
  }
  canvas.addEventListener("webglcontextlost", onLost);
  return {
    size(width: number, height: number) {
      if (width === canvas.width && height === canvas.height) return;
      gl.setSize(width, height, false);
      wake();
    },
    show(value: boolean) {
      visible = value;
      if (visible) {
        if (!start) start = performance.now();
        wake();
      } else {
        cancelAnimationFrame(handle);
        handle = 0;
      }
    },
    select(i: number) {
      if (selected !== i) {
        selected = i;
        turns[i].jump = 1;
        wake();
      }
    },
    point(i: number, x = 0, y = 0) {
      hover = i;
      tx = x;
      ty = y;
      wake();
    },
    dispose() {
      visible = false;
      cancelAnimationFrame(handle);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.dispose();
      set.dispose();
    },
  };
}
export type GridState = {
  width: number;
  height: number;
  visible: boolean;
  selection: number;
  pointer: [number, number, number];
};

export function applyGrid(
  grid: ReturnType<typeof createGrid>,
  state: GridState,
) {
  grid.size(state.width, state.height);
  grid.select(state.selection);
  grid.point(...state.pointer);
  grid.show(state.visible);
}
