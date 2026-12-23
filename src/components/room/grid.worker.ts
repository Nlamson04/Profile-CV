import { createGrid, applyGrid, type GridState } from "./SkillIcons";

let grid: ReturnType<typeof createGrid> | undefined;
self.onmessage = ({
  data,
}: MessageEvent<{ surface: OffscreenCanvas } | GridState>) => {
  if ("surface" in data) {
    grid = createGrid(
      data.surface,
      () => self.postMessage("ready"),
      () => self.postMessage("lost"),
    );
  } else if (grid) applyGrid(grid, data);
};
