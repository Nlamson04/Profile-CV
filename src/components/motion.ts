import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

type Tick = (time: number, dt: number) => void;
const draws = new Set<Tick>();
export const motion = {
  progress: 0,
  scroll: 0,
  x: 0.5,
  y: 0.5,
  velocity: 0,
  reduced: false,
  coarse: false,
};
export function onTick(fn: Tick) {
  draws.add(fn);
  return () => {
    draws.delete(fn);
  };
}

export function useMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      coarse = matchMedia("(pointer: coarse)");
    let cleanup: () => void;
    function init() {
      cleanup?.();
      motion.reduced = reduced.matches;
      motion.coarse = coarse.matches;
      const desktop = !motion.coarse && !motion.reduced;
      const lenis = desktop
        ? new Lenis({
            autoRaf: false,
            anchors: true,
            lerp: 0.115,
            smoothWheel: true,
            prevent: (node) => node.hasAttribute("data-lenis-prevent"),
          })
        : null;
      lenis?.on("scroll", ScrollTrigger.update);
      const ctx = gsap.context(() => {
        if (!motion.reduced) {
          gsap.utils.toArray<HTMLElement>(".draw-rule").forEach((line) =>
            gsap.from(line, {
              scaleX: 0,
              transformOrigin: "left",
              duration: 0.86,
              ease: "power3.out",
              scrollTrigger: { trigger: line, start: "top 94%", once: true },
            }),
          );
        }
      });
      const cards = gsap.utils.toArray<HTMLElement>(".collage");
      const skew = desktop
        ? cards.map((c) =>
            gsap.quickTo(c, "skewY", { duration: 0.36, ease: "power3.out" }),
          )
        : [];
      function pointer(ev: PointerEvent) {
        motion.x = ev.clientX / innerWidth;
        motion.y = 1 - ev.clientY / innerHeight;
      }
      if (desktop)
        window.addEventListener("pointermove", pointer, { passive: true });
      let last = 0,
        velocity = 0,
        max = 1;
      function refresh() {
        max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      }
      ScrollTrigger.addEventListener("refresh", refresh);
      refresh();
      function tick(time: number, delta: number) {
        lenis?.raf(time * 1000);
        motion.progress = scrollY / max;
        motion.scroll = scrollY / Math.max(1, innerHeight);
        const dt = Math.min(delta / 1000, 0.1);
        velocity +=
          ((lenis?.velocity || 0) - velocity) * (1 - Math.pow(0.83, dt * 60));
        motion.velocity = velocity;
        const angle = gsap.utils.clamp(-2.2, 2.2, velocity * 0.044);
        if (Math.abs(angle - last) > 0.012) {
          skew.forEach((set) => set(angle));
          last = angle;
        }
        if (!document.hidden) draws.forEach((draw) => draw(time, dt));
      }
      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);
      let timer = 0,
        stopped = false;
      function loaded() {
        if (stopped) return;
        clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 90);
      }
      document.fonts.ready.then(loaded);
      document.addEventListener("load", loaded, true);
      const lock = () => {
        if (document.querySelector("dialog[open]")) lenis?.stop();
        else lenis?.start();
      };
      window.addEventListener("nls-modal", lock);
      cleanup = () => {
        stopped = true;
        clearTimeout(timer);
        document.removeEventListener("load", loaded, true);
        window.removeEventListener("pointermove", pointer);
        window.removeEventListener("nls-modal", lock);
        gsap.ticker.remove(tick);
        ScrollTrigger.removeEventListener("refresh", refresh);
        ctx.revert();
        skew.forEach((set) => set.tween.kill());
        if (cards.length) gsap.set(cards, { clearProps: "transform" });
        lenis?.destroy();
      };
    }
    init();
    reduced.addEventListener("change", init);
    coarse.addEventListener("change", init);
    return () => {
      cleanup();
      reduced.removeEventListener("change", init);
      coarse.removeEventListener("change", init);
    };
  }, []);
}
