import * as T from "three";
import type { Journey } from "./useRoomTour";

// One continuous move from the roofline to the lit centre window. The
// forward move ends just short of the glazing, behind the portrait dissolve.
export function frameTower(
  camera: T.PerspectiveCamera,
  w: number,
  h: number,
  journey: Journey,
) {
  const t = journey.position,
    aspect = w / h,
    narrow = aspect < 0.9;
  const ease = (a: number, b: number) => T.MathUtils.smoothstep(t, a, b);
  const rise = ease(0, 0.47),
    travel = ease(0.08, 0.88),
    approach = ease(0.51, 0.96);
  const fov = 34 - 5 * rise + 4 * approach;
  const half = Math.tan(T.MathUtils.degToRad(fov * 0.5));
  const width = T.MathUtils.lerp(
    narrow ? 16.7 : 23.8,
    narrow ? 7.4 : 12.2,
    travel,
  );
  const radius = Math.max(8, (width / (aspect * half)) * 0.5, 5.9 / (2 * half));
  const distance = radius * Math.pow(6 / radius, approach);
  const yaw = -0.196 + 0.41 * travel - 0.19 * approach;
  const tilt = 0.022 - 0.1 * rise + 0.08 * approach;
  const aim = 3.26 - 1.91 * rise - 0.17 * approach;
  const center = 0.71 * approach;
  camera.position.set(
    center + distance * Math.sin(yaw) * Math.cos(tilt),
    aim + distance * Math.sin(tilt),
    distance * Math.cos(yaw) * Math.cos(tilt),
  );
  camera.lookAt(center, aim, 0);
  camera.rotateZ(
    0.014 * Math.sin(Math.PI * travel) - 0.009 * Math.sin(Math.PI * approach),
  );
  camera.fov = fov;
  const dy =
    (narrow ? -0.074 : -0.126) * (1 - rise) - 0.04 * rise * (1 - approach);
  camera.setViewOffset(w, h, 0, h * dy, w, h);
  camera.updateMatrixWorld();
}
