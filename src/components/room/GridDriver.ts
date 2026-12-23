import { createGrid, applyGrid, type GridState } from "./SkillIcons";
// Keep layout and the six real buttons on the page. Only the GPU surface
// changes owners. A transferred canvas must be replaced on worker failure.
export function renderSkills(canvas: HTMLCanvasElement, lost: () => void) {
  const host = canvas.parentElement!;
  const state: GridState = {
    width: 1,
    height: 1,
    visible: false,
    selection: 0,
    pointer: [-1, 0, 0],
  };
  let worker: Worker | null = null,
    local: ReturnType<typeof createGrid> | null = null;
  let visible = false,
    disposed = false;
  function ready() {
    if (!disposed) host.dataset.live = "true";
  }
  function update() {
    if (worker) worker.postMessage(state);
    else if (local) applyGrid(local, state);
  }
  function fallback() {
    if (disposed || local) return;
    worker?.terminate();
    worker = null;
    host.removeAttribute("data-live");
    const replacement = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(replacement);
    canvas = replacement;
    try {
      local = createGrid(canvas, ready, lost);
      update();
    } catch {
      lost();
    }
  }
  if (
    typeof Worker !== "undefined" &&
    typeof canvas.transferControlToOffscreen === "function"
  ) {
    try {
      worker = new Worker(new URL("./grid.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onerror = fallback;
      worker.onmessage = ({ data }) =>
        data === "ready" ? ready() : fallback();
      const surface = canvas.transferControlToOffscreen();
      worker.postMessage({ surface }, [surface]);
    } catch {
      fallback();
    }
  } else local = createGrid(canvas, ready, lost);

  function sync() {
    state.visible = visible && !document.hidden;
    update();
  }
  const resize = new ResizeObserver(
    ([
      {
        contentRect: { width, height },
      },
    ]) => {
      const scale = Math.min(
        2,
        devicePixelRatio,
        Math.sqrt(460000 / Math.max(1, width * height)),
      );
      state.width = Math.max(1, Math.round(width * scale));
      state.height = Math.max(1, Math.round(height * scale));
      update();
    },
  );
  const view = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  resize.observe(host);
  view.observe(host);
  document.addEventListener("visibilitychange", sync);
  return {
    point(i: number, x = 0, y = 0) {
      state.pointer = [i, x, y];
      update();
    },
    select(i: number) {
      state.selection = i;
      update();
    },
    dispose() {
      disposed = true;
      resize.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", sync);
      worker?.terminate();
      local?.dispose();
    },
  };
}
