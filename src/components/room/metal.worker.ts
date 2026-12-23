import { Shape, ExtrudeGeometry, Vector3, Color } from "three";
export type Outline = {
  name: string;
  width: number;
  paths: ReturnType<Shape["toJSON"]>[];
  tint: string;
};
export type Solid = {
  name: string;
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
};

// Triangulation of the intricate paths can take several frames. Keep it off
// the scroll/interaction thread and transfer only the three render attributes.
self.onmessage = ({ data }: MessageEvent<Outline>) => {
  const { paths, name, width, tint } = data;
  const shapes = paths.map((path) => new Shape().fromJSON(path));
  const geometry = new ExtrudeGeometry(shapes, {
    depth: 0.073 * width,
    curveSegments: 3,
    bevelSegments: 2,
    bevelSize: width * 0.0028,
    bevelThickness: width * 0.009,
  });
  geometry.center();
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new Vector3());
  const scale = 1.12 / Math.max(size.x, size.y);
  geometry.scale(scale, -scale, scale);
  const positions = geometry.attributes.position.array as Float32Array;
  const normals = geometry.attributes.normal.array as Float32Array;
  const colors = new Float32Array(positions.length);
  const base = new Color(tint),
    yellow = new Color("#ffdc47"),
    blue = new Color("#80d7ff");
  // ExtrudeGeometry stores a cap and side group for each continuous shape.
  // Color an entire component at once to avoid seams between its triangles.
  for (let i = 0; i < geometry.groups.length; i += 2) {
    const { start } = geometry.groups[i],
      end = geometry.groups[i + 2]?.start ?? positions.length / 3;
    let x = 0,
      y = 0;
    for (let j = start; j < end; j++) {
      x += positions[j * 3];
      y += positions[j * 3 + 1];
    }
    const col =
      name === "Python" && y < 0
        ? yellow
        : name === "K-Means"
          ? y > 0
            ? blue
            : x < 0
              ? yellow
              : base
          : base;
    for (let j = start; j < end; j++) col.toArray(colors, j * 3);
  }
  const result: Solid = { name, positions, normals, colors };
  self.postMessage(result, {
    transfer: [positions.buffer, normals.buffer, colors.buffer],
  });
  geometry.dispose();
};
