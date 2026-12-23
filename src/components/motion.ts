import { useEffect } from "react";
import gsap from "gsap";
import Lenis from "lenis";

type Tick = (time: number, dt: number) => void;
export const motion = { scroll: 0, reduced: false, coarse: false };

export function onTick(fn: Tick) {
  const tick = (time: number, delta: number) => fn(time, delta * 0.001);
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
  };
}

export function useMotion() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      coarse = matchMedia("(pointer: coarse)");
    let cleanup: (() => void) | undefined;
    function init() {
      cleanup?.();
      motion.reduced = reduced.matches;
      motion.coarse = coarse.matches;
      motion.scroll = 0;
      if (motion.reduced) {
        cleanup = undefined;
        return;
      }

      // These rules enter once. Image loads and the mobile address bar
      // should never trigger a document-wide remeasurement while scrolling.
      const rules = document.querySelectorAll<HTMLElement>(".draw-rule");
      const animations: Animation[] = [];
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            observer.unobserve(target);
            animations.push(
              target.animate(
                [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
                {
                  duration: 860,
                  easing: "cubic-bezier(.165,.84,.44,1)",
                },
              ),
            );
          }
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      rules.forEach((line) => observer.observe(line));

      const lenis = motion.coarse
        ? null
        : new Lenis({
            autoRaf: false,
            anchors: true,
            lerp: 0.115,
            smoothWheel: true,
            prevent: (node) => node.hasAttribute("data-lenis-prevent"),
          });
      const cards = lenis ? gsap.utils.toArray<HTMLElement>(".collage") : [];
      const skew = cards.map((c) =>
        gsap.quickTo(c, "skewY", { duration: 0.36, ease: "power3.out" }),
      );
      let last = 0,
        velocity = 0;
      function tick(time: number, delta: number) {
        if (!lenis || document.hidden) return;
        lenis.raf(time * 1000);
        motion.scroll =
          lenis.animatedScroll / Math.max(1, lenis.dimensions.height);
        if (!skew.length) return;
        const dt = Math.min(delta / 1000, 0.1);
        velocity += (lenis.velocity - velocity) * (1 - Math.pow(0.83, dt * 60));
        const angle = gsap.utils.clamp(-2.2, 2.2, velocity * 0.044);
        if (Math.abs(angle - last) > 0.012) {
          skew.forEach((set) => set(angle));
          last = angle;
        }
      }
      const lock = () => {
        if (document.querySelector("dialog[open]")) lenis?.stop();
        else lenis?.start();
      };
      if (lenis) {
        gsap.ticker.add(tick, false, true);
        window.addEventListener("nls-modal", lock);
      }
      cleanup = () => {
        observer.disconnect();
        animations.forEach((animation) => animation.cancel());
        window.removeEventListener("nls-modal", lock);
        gsap.ticker.remove(tick);
        skew.forEach((set) => set.tween.kill());
        if (cards.length) gsap.set(cards, { clearProps: "transform" });
        lenis?.destroy();
      };
    }
    init();
    reduced.addEventListener("change", init);
    coarse.addEventListener("change", init);
    return () => {
      cleanup?.();
      reduced.removeEventListener("change", init);
      coarse.removeEventListener("change", init);
    };
  }, []);
}
