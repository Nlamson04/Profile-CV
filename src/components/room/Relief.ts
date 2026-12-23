import type { Outline, Solid } from "./metal.worker";
import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { softbox } from "./SkillIcons";

// The same local vectors are the fallback and the outlines of the 3D solids.
// Four bevelled marks share one small, visibility-gated render surface.
export function renderMarks(host: HTMLElement, lost: () => void) {
  const canvas = host.querySelector("canvas")!;
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const camera = new T.OrthographicCamera(-4, 4, 1, -1, 0.1, 30);
  camera.position.z = 10;
  const scene = new T.Scene(),
    matcap = softbox(),
    loader = new SVGLoader();
  const cache = new Map<
    string,
    T.Mesh<T.BufferGeometry, T.MeshMatcapMaterial>
  >();
  let objects: Array<T.Mesh> = [],
    handle = 0,
    visible = false,
    hover = -1,
    start = 0,
    previous = 0;
  const boosts = [0, 0, 0, 0];
  const worker = new Worker(new URL("./metal.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onerror = lost;
  const inflight = new Set<string>();
  const material = new T.MeshMatcapMaterial({
    matcap,
    vertexColors: true,
    side: T.DoubleSide,
  });
  // Preserve the polished sidewalls but lift the darkest front reflections.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "diffuseColor.rgb * matcapColor.rgb",
      "diffuseColor.rgb * (matcapColor.rgb * .83 + .35)",
    );
  };
  let requested: string[] = [];
  function prepare(el: HTMLElement) {
    const name = el.dataset.brand!;
    if (cache.has(name) || inflight.has(name)) return name;
    const svg = el.querySelector("svg")!;
    const data = loader.parse(
      svg.outerHTML.replaceAll("currentColor", "#ffffff"),
    );
    const paths = data.paths
      .flatMap((p) => SVGLoader.createShapes(p))
      .map((s) => s.toJSON());
    if (!paths.length) throw new Error("Missing logo outline");
    const payload: Outline = {
      name,
      width: svg.viewBox.baseVal.width,
      paths,
      tint: el.dataset.tint!,
    };
    inflight.add(name);
    worker.postMessage(payload);
    return name;
  }
  function present() {
    if (!requested.length || !requested.every((name) => cache.has(name)))
      return;
    objects = requested.map((name) => cache.get(name)!);
    scene.clear();
    scene.add(...objects);
    start = 0;
    hover = -1;
    if (!handle) sync();
  }
  // Upload each finished solid once on arrival. Switching groups then only
  // swaps four resident meshes and never stalls to compute their bounds.
  const warmup = new T.WebGLRenderTarget(2, 2);
  const warmScene = new T.Scene();
  function upload(geometry: T.BufferGeometry) {
    const mesh = new T.Mesh(geometry, material);
    mesh.frustumCulled = false;
    warmScene.add(mesh);
    gl.setRenderTarget(warmup);
    gl.render(warmScene, camera);
    gl.setRenderTarget(null);
    warmScene.remove(mesh);
    return mesh;
  }
  worker.onmessage = ({ data }: MessageEvent<Solid>) => {
    const { name, positions, normals, colors } = data;
    inflight.delete(name);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new T.BufferAttribute(normals, 3));
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    cache.set(name, upload(geometry));
    if (requested.includes(name)) present();
  };
  function draw(now: number) {
    handle = 0;
    if (!visible || !objects.length) return;
    const delta = Math.min(0.05, (now - previous) * 0.001);
    previous = now;
    if (!start) start = now;
    objects.forEach((o, i) => {
      const phase = now * 0.0015 + i * 1.45;
      const t = T.MathUtils.clamp((now - start - i * 59) / 630, 0, 1);
      const intro = (1 - t) ** 3;
      boosts[i] +=
        ((hover === i ? 1 : 0) - boosts[i]) * (1 - Math.exp(-delta * 10));
      const pulse = boosts[i];
      o.position.set(
        i * 2 - 3,
        0.055 * Math.sin(phase) - intro * 0.59 + 0.04 * pulse,
        0,
      );
      o.rotation.set(
        0.1 + 0.19 * Math.cos(phase * 0.7) - intro * 0.6,
        0.39 * Math.sin(phase) - 1.46 * intro + 0.25 * pulse,
        0.045 * Math.sin(phase) + intro * 0.2,
      );
      o.scale.setScalar(1 - 0.86 * intro + 0.25 * pulse);
    });
    gl.render(scene, camera);
    if (!host.dataset.live) host.dataset.live = "true";
    handle = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(handle);
    handle = 0;
    if (visible && !document.hidden) handle = requestAnimationFrame(draw);
  }
  const watch = new IntersectionObserver((list) => {
    visible = list[list.length - 1].isIntersecting;
    sync();
  });
  const size = new ResizeObserver(() => {
    const scale = Math.min(2, devicePixelRatio);
    gl.setSize(
      Math.max(1, canvas.clientWidth * scale),
      Math.max(1, canvas.clientHeight * scale),
      false,
    );
  });
  watch.observe(canvas);
  size.observe(canvas);
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", sync);
  let pending = 0;
  return {
    // Process one off-screen mark per idle slice. Foreground selections
    // bypass this queue and the worker never extrudes the same mark twice.
    preload() {
      const queue = Array.from(
        host.querySelectorAll<HTMLElement>("[hidden] [data-brand]"),
      );
      function next() {
        const el = queue.shift();
        if (!el) return;
        try {
          prepare(el);
        } catch {
          return;
        }
        if (queue.length) schedule();
      }
      function schedule() {
        pending = window.requestIdleCallback
          ? window.requestIdleCallback(next, { timeout: 180 })
          : window.setTimeout(next, 32);
      }
      schedule();
    },
    refresh() {
      try {
        requested = Array.from(
          host.querySelectorAll<HTMLElement>(
            ":scope > div:not([hidden]) [data-brand]",
          ),
          prepare,
        );
        objects = [];
        if (!requested.every((name) => cache.has(name)))
          host.removeAttribute("data-live");
        present();
      } catch {
        lost();
      }
    },
    point(i: number) {
      hover = i;
    },
    dispose() {
      visible = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(pending);
      else window.clearTimeout(pending);
      cancelAnimationFrame(handle);
      watch.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      cache.forEach((o) => {
        o.geometry.dispose();
      });
      worker.terminate();
      warmup.dispose();
      material.dispose();
      matcap.dispose();
      gl.dispose();
    },
  };
}
