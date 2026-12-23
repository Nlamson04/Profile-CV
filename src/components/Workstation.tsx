import { Canvas, useThree, useFrame, useLoader } from "@react-three/fiber";
import * as T from "three";
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import olive from "@/assets/images/studio/olive.webp";
import skyMap from "@/assets/images/studio/sky.webp";
import windows from "@/assets/images/studio/windows.webp";
import { frameTower } from "./room/camera";
import { makeLens } from "./room/Lens";
import { makeTower } from "./room/Tower";
import type { Journey } from "./room/useRoomTour";

type Props = {
  journey: Journey;
  name: string;
  fail: () => void;
  ready: () => void;
};
function Architecture({ journey, name, fail, ready }: Props) {
  const { gl, advance, size } = useThree();
  const [sky, panes, foliage] = useLoader(T.TextureLoader, [
    skyMap.src,
    windows.src,
    olive.src,
  ]);
  const tower = useMemo(() => {
    for (const texture of [sky, panes, foliage]) {
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 4;
    }
    return makeTower(panes, foliage, sky);
  }, [sky, panes, foliage]);
  const lens = useMemo(() => makeLens(sky), [sky]);
  const seen = useRef(false);
  useLayoutEffect(() => {
    let mounted = true;
    const draw = () => {
      if (mounted) {
        lens.spell(name, size.width / size.height);
        journey.wake();
      }
    };
    // Wait until the frame subscriber has mounted even with warm fonts.
    document.fonts.ready.then(draw);
    return () => {
      mounted = false;
    };
  }, [name, size.width, size.height, journey, lens]);
  useLayoutEffect(() => {
    // The tour already owns requestAnimationFrame. Render in that same tick.
    journey.wake = () => advance(performance.now() / 1000, false);
    const lost = (e: Event) => {
      e.preventDefault();
      fail();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      journey.wake = () => {};
      tower.dispose();
      lens.dispose();
    };
  }, [gl, fail, journey, advance, tower, lens]);

  useFrame(({ camera, scene, size }) => {
    if (!seen.current) {
      lens.prime(gl, scene, camera);
    }
    const t = journey.position;
    frameTower(camera as T.PerspectiveCamera, size.width, size.height, journey);
    tower.reflect(t);
    lens.render(gl, scene, camera, t, journey.moving);
    if (!seen.current) {
      seen.current = true;
      ready();
    }
  }, 1);
  return (
    <>
      <hemisphereLight intensity={1.25} color="#e2edff" groundColor="#9f9abb" />
      <directionalLight
        color="#ffe3c2"
        intensity={2.46}
        position={[-7, 9, 6]}
      />
      <directionalLight
        color="#ff945a"
        intensity={1.64}
        position={[4, 3, -5]}
      />
      <primitive object={tower.building} />
    </>
  );
}
export default memo(function Workstation(props: Props) {
  return (
    <Canvas
      frameloop="never"
      resize={{ scroll: false }}
      dpr={[1, 1.45]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      }}
      camera={{ fov: 34, near: 0.06, far: 160 }}
    >
      <Architecture {...props} />
    </Canvas>
  );
});
