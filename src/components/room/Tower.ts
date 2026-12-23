import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function makeTower(
  windows: T.Texture,
  foliage: T.Texture,
  sky: T.Texture,
) {
  const building = new T.Group(),
    roof = new T.Group(),
    base = new T.Group(),
    curtain = new T.Group();
  building.add(base, curtain, roof);
  const stone = new T.MeshLambertMaterial({ vertexColors: true });
  const glow = new T.MeshBasicMaterial({ vertexColors: true });
  const glazing = new T.MeshBasicMaterial({
    map: windows,
    vertexColors: true,
    side: T.DoubleSide,
  });
  // Moving sky reflection and a subtle shadow under each overhang. The
  // existing interior atlas is still visible through every window.
  const offset = { value: 0 };
  glazing.onBeforeCompile = (shader) => {
    shader.uniforms.skyReflection = { value: sky };
    shader.uniforms.dolly = offset;
    shader.fragmentShader =
      "uniform sampler2D skyReflection; uniform float dolly;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      #include <map_fragment>
      float h=fract(vMapUv.y*3.);
      float x=vMapUv.x;
      float pane=floor(x*10.);
      vec2 reflected=vec2(.96-x*.61-.23*dolly+.002*sin(13.*pane),.16+h*.39+.11*dolly);
      vec3 environment=texture2D(skyReflection,reflected).rgb;
      float glint=exp(-abs(x-h*.13-.92+1.04*dolly)*15.);
      float ao=(.58+.42*smoothstep(0.,.14,1.-h))*(.72+.28*smoothstep(0.,.12,h));
      diffuseColor.rgb=diffuseColor.rgb*ao*.94+environment*vec3(.11,.16,.24)*(.22+.45*h+.12*cos(pane*17.)+.37*glint);
      diffuseColor.rgb+=vec3(.18,.12,.08)*glint*glint;
    `,
      );
  };
  const leaves = new T.MeshBasicMaterial({
    map: foliage,
    vertexColors: true,
    alphaTest: 0.38,
    side: T.DoubleSide,
  });
  const rails = new T.MeshBasicMaterial({
    color: "#92b7d6",
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const bronze = "#342731",
    trim = "#201f29",
    cream = "#b8a08c",
    light = "#ffcf86";
  let seed = 1867;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  // Each moving part has a single batch per finish, including railings and greenery.
  const batches = new Map<T.Group, Map<T.Material, T.BufferGeometry[]>>();
  function add(
    parent: T.Group,
    geo: T.BufferGeometry,
    mat: T.Material,
    color: string,
  ) {
    const colors = [],
      c = new T.Color(color);
    for (let i = 0; i < geo.attributes.position.count; i++)
      colors.push(c.r, c.g, c.b);
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    if (!batches.has(parent)) batches.set(parent, new Map());
    const group = batches.get(parent)!;
    if (!group.has(mat)) group.set(mat, []);
    if (geo.index) {
      group.get(mat)!.push(geo.toNonIndexed());
      geo.dispose();
    } else group.get(mat)!.push(geo);
  }
  function box(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    mat: T.Material = stone,
    rot = 0,
  ) {
    add(
      g,
      new T.BoxGeometry(w, h, d).rotateY(rot).translate(x, y, z),
      mat,
      color,
    );
  }
  function windowRow(
    g: T.Group,
    row: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
    tint = "#ffffff",
  ) {
    const plane = new T.PlaneGeometry(w, h);
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i), (2 - row + uv.getY(i)) / 3);
    add(g, plane.rotateY(angle).translate(x, y, z), glazing, tint);
  }
  function tree(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    s: number,
    flip = false,
  ) {
    // Stagger two crowns in depth so the silhouette changes with the orbit.
    for (const side of [-1, 1]) {
      const h = s * (side === 1 ? 1.5 : 1.18);
      const plane = new T.PlaneGeometry(h * (flip ? -1 : 1) * 0.85, h);
      add(
        g,
        plane
          .rotateY(side * 0.38)
          .translate(x + side * 0.08 * s, y + h * 0.5, z + 0.19 * side),
        leaves,
        side === 1 ? "#d8cbb6" : "#8b9d98",
      );
    }
  }
  function planter(g: T.Group, x: number, y: number, z: number, w: number) {
    box(g, x, y + 0.17, z, w, 0.34, 0.58, "#584848");
    box(g, x, y + 0.34, z, w + 0.02, 0.026, 0.6, "#a3836f");
    box(g, x, y + 0.05, z + 0.292, w, 0.015, 0.009, light, glow);
    for (let i = 0; i < Math.round(w * 3); i++) {
      const s = 0.47 + random() * 0.29;
      add(
        g,
        new T.PlaneGeometry(s, s)
          .rotateY(random() - 0.5)
          .translate(x - w / 2 + 0.2 + i * 0.32, y + 0.25, z + random() * 0.2),
        leaves,
        i % 3 ? "#bebb83" : "#6d856d",
      );
    }
  }
  function slab(g: T.Group, x: number, y: number, w: number, d: number) {
    box(g, x, y - 0.25, 0, w - 0.24, 0.11, d - 0.14, bronze);
    box(g, x, y - 0.183, 0, w - 0.17, 0.032, d - 0.12, light, glow);
    box(g, x, y - 0.08, 0, w, 0.16, d, cream);
    box(g, x, y - 0.038, d * 0.5, w, 0.027, 0.025, "#fff0d3", glow);
    for (let i = -w / 2 + 0.6; i < w / 2; i += 1.4)
      box(g, x + i, y - 0.096, d * 0.5, 0.01, 0.12, 0.01, "#735c51");
  }
  function facade(
    g: T.Group,
    x: number,
    y: number,
    w: number,
    d: number,
    h: number,
    row: number,
  ) {
    windowRow(g, row, x, y + h / 2, d / 2, w, h);
    for (let j = 0; j <= 10; j++)
      box(g, x - w / 2 + (j * w) / 10, y + h / 2, d / 2, 0.042, h, 0.095, trim);
    for (const side of [-1, 1]) {
      windowRow(
        g,
        (row + 1) % 3,
        x + (side * w) / 2,
        y + h / 2,
        0,
        d,
        h,
        (side * Math.PI) / 2,
        "#a8acbe",
      );
      for (let j = 0; j <= 10; j++)
        box(
          g,
          x + (side * w) / 2,
          y + h / 2,
          (j * d) / 10 - d / 2,
          0.075,
          h,
          0.045,
          trim,
        );
    }
    box(g, x, y + h * 0.85, d / 2 + 0.04, w, 0.024, 0.045, trim);
  }
  // Recessed upper penthouse, floating eaves, screen fins, rooftop gardens.
  slab(roof, 0, 2.7, 14.7, 7.7);
  facade(roof, 0.7, 2.7, 9.6, 4.55, 2.26, 0);
  slab(roof, 0.7, 5.25, 10.52, 5.52);
  box(roof, -0.6, 5.37, -0.39, 7.25, 0.23, 3.85, "#c7b1a0");
  for (let i = 0; i < 23; i++)
    box(
      roof,
      -3.96 + i * 0.11,
      3.84,
      2.38,
      0.05,
      2.26,
      0.22,
      "#76503a",
      stone,
      -0.38,
    );
  for (let i = 0; i < 9; i++)
    box(roof, 4.45 + i * 0.112, 3.84, 2.38, 0.04, 2.26, 0.21, bronze);
  for (let i = 0; i < 14; i++)
    box(roof, -5.6, 4.59, 1.9 - i * 0.264, 2.87, 0.105, 0.086, cream);
  for (const z of [-1.48, 1.85])
    box(roof, -6.94, 3.64, z, 0.076, 1.89, 0.076, trim);
  planter(roof, -4.82, 2.7, 2.93, 4.37);
  planter(roof, 5.37, 2.7, 2.94, 3.24);
  tree(roof, -5.22, 2.71, 2.35, 1.52);
  tree(roof, -6.38, 2.71, 2.41, 1.04, true);
  tree(roof, 6.15, 2.72, 1.55, 1.6, true);
  for (let j = 0; j <= 17; j++)
    box(roof, -7.08 + j * 0.833, 3.08, 3.65, 0.022, 0.76, 0.023, bronze);
  box(roof, 0, 3.47, 3.65, 14.2, 0.025, 0.031, bronze);
  const balcony = new T.Mesh(new T.PlaneGeometry(14.16, 0.73), rails);
  balcony.position.set(0, 3.085, 3.65);
  roof.add(balcony);
  for (let i = 0; i < 10; i++) {
    const x = -6.24 + i * 1.386;
    box(curtain, x, 2.367, 3.265, 0.072, 0.025, 0.042, "#ffdb9c", glow);
    box(curtain, x, 1.207, 3.221, 0.014, 2.38, 0.026, "#413c43");
  }
  slab(curtain, 0, 0, 14.65, 7.6);
  box(curtain, 0, 2.397, 0, 13.92, 0.014, 6.42, "#324467");
  facade(curtain, 0, 0.01, 13.92, 6.42, 2.39, 1);
  for (let j = 0; j <= 4; j++) {
    const y = -2.62 * (j + 1);
    facade(base, 0, y, 13.68, 6.91, 2.33, (j + 2) % 3);
    slab(base, 0, y, 14.18, 7.35);
    for (const x of [-5.23, 5.23])
      for (let i = 0; i < 7; i++)
        box(base, x + i * 0.112, y + 1.17, 3.51, 0.048, 2.36, 0.24, bronze);
  }
  for (const [g, batch] of batches)
    for (const [m, parts] of batch) {
      const merged = mergeGeometries(parts);
      const mesh = new T.Mesh(merged, m);
      g.add(mesh);
      parts.forEach((p) => p.dispose());
    }
  return {
    building,
    roof,
    base,
    curtain,
    reflect(t: number) {
      offset.value = t;
    },
    dispose() {
      const materials = new Set<T.Material>();
      building.traverse((obj) => {
        if (
          obj instanceof T.Mesh ||
          obj instanceof T.LineSegments ||
          obj instanceof T.Points
        ) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach((m) => m.dispose());
    },
  };
}
