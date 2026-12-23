"use client";
import dynamic from "next/dynamic";
import {
  Component,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import { useLanguage } from "./Language";
import { usePhone } from "./usePhone";

const GPU = dynamic(() => import("./RevealCanvas"), { ssr: false });
export class GLBoundary extends Component<
  { fail: () => void; children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
let capable: boolean | undefined;
export function supportsGL() {
  if (capable === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    capable = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return capable;
}
export function BlueprintReveal({
  surface,
  suit,
}: {
  surface: string;
  suit: string;
}) {
  const { t, lang } = useLanguage();
  const phone = usePhone();
  const [scanReady, setScanReady] = useState(false),
    [brushing, setBrushing] = useState(false);
  const host = useRef<HTMLButtonElement>(null),
    start = useRef([0, 0]),
    dragged = useRef(false);
  const [mounted, mount] = useState(false),
    [active, activate] = useState(false);
  const [failed, setFailed] = useState(false),
    [full, setFull] = useState(false),
    [loaded, mark] = useState(false);
  const fail = useCallback(() => setFailed(true), []),
    ready = useCallback(() => mark(true), []);
  useEffect(() => {
    // Keep GL setup and shader compilation off the intro's critical path.
    const intro = document.querySelector<HTMLElement>(".spider-intro");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let io: IntersectionObserver | undefined;
    let started = false;
    let visible = false;
    function syncPlayback() {
      const play = visible && !document.hidden && !reduced.matches;
      activate(play);
      if (reduced.matches) {
        // Keep the selected photo and release the GPU even when the system
        // preference changes after the initial render.
        mount(false);
        mark(false);
        setBrushing(false);
      } else if (play) {
        if (supportsGL()) mount(true);
        else fail();
      }
    }
    function startGPU() {
      if (started || !host.current) return;
      started = true;
      io = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        syncPlayback();
      });
      io.observe(host.current);
      reduced.addEventListener("change", syncPlayback);
      document.addEventListener("visibilitychange", syncPlayback);
    }
    const end = (event: AnimationEvent) => {
      if (event.target === intro) startGPU();
    };
    const animation = intro
      ?.getAnimations()
      .find((a) => a.playState === "running");
    if (animation) intro?.addEventListener("animationend", end);
    else startGPU();
    const timer = window.setTimeout(startGPU, 1700);
    return () => {
      window.clearTimeout(timer);
      intro?.removeEventListener("animationend", end);
      reduced.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      io?.disconnect();
    };
  }, [fail]);
  const scanning =
    phone && active && (failed ? scanReady : loaded) && !brushing && !full;
  const portrait = (
    <>
      <img
        className="underlay"
        src={full && (!loaded || failed) ? suit : surface}
        alt=""
        width="896"
        height="1120"
        fetchPriority="high"
        style={{ visibility: loaded && !failed ? "hidden" : "visible" }}
      />
      {mounted && !failed && (
        <div
          className="gpu"
          aria-hidden="true"
          style={{ opacity: loaded ? 1 : 0 }}
        >
          <GLBoundary fail={fail}>
            <GPU
              host={host}
              surface={surface}
              suit={suit}
              full={full}
              phone={phone}
              scanning={scanning}
              active={active}
              fail={fail}
              ready={ready}
            />
          </GLBoundary>
        </div>
      )}
    </>
  );
  return (
    <button
      className="portrait touch-pan-y"
      data-scan={scanning || undefined}
      type="button"
      ref={host}
      aria-label={
        (lang === "vi"
          ? "Chân dung Nguyễn Lam Sơn. "
          : "Portrait of Nguyen Lam Son. ") + t(full ? "showPhoto" : "showMask")
      }
      aria-pressed={full}
      onPointerDown={(e) => {
        start.current = [e.clientX, e.clientY];
        dragged.current = false;
      }}
      onPointerCancel={() => {
        dragged.current = true;
        if (phone) setBrushing(false);
      }}
      onPointerUp={() => {
        if (phone) setBrushing(false);
      }}
      onPointerMove={(e) => {
        if (!e.buttons) return;
        const dx = Math.abs(e.clientX - start.current[0]);
        const dy = Math.abs(e.clientY - start.current[1]);
        if (Math.hypot(dx, dy) > 10) dragged.current = true;
        if (phone && dx >= 16 && dx >= dy * 1.5) setBrushing(true);
      }}
      onClick={(e) => {
        if (
          document
            .querySelector(".spider-intro")
            ?.getAnimations()
            .some((a) => a.playState === "running")
        )
          return;
        if (e.detail === 0 || !dragged.current) setFull((v) => !v);
      }}
    >
      {phone && failed ? (
        <>
          <span className="scan-face">{portrait}</span>
          <span className="scan-suit" aria-hidden="true">
            <img
              className="underlay"
              src={suit}
              alt=""
              width="896"
              height="1120"
              onLoad={() => setScanReady(true)}
            />
          </span>
        </>
      ) : (
        portrait
      )}
    </button>
  );
}
