import { useEffect, useMemo, useRef, useState } from "react";

export const tour = [0, 8, 1, 7, 2, 6, 3, 4, 5] as const;
export type Journey = {
  position: number;
  moving: boolean;
  wake: () => void;
};
export const sectionId = (id: number) => (id < 0 ? "studio" : "point-" + id);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function ease(v: number, a: number, b: number) {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Native scrolling owns navigation, including keyboard, history and touch.
// The opening shot, glass lettering and portrait handoff share one clock.
export function useRoomTour() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const journey = useMemo<Journey>(
    () => ({
      position: 0,
      moving: false,
      wake: () => {},
    }),
    [],
  );
  useEffect(() => {
    const page = root.current!;
    const hero = page.querySelector<HTMLElement>(".studio-hero")!;
    const stage = page.querySelector<HTMLElement>(".studio-stage")!;
    const reel = page.querySelector<HTMLElement>(".studio-reel")!;
    const city = page.querySelector<HTMLElement>(".studio-city")!;
    const chapters = Array.from(
      page.querySelectorAll<HTMLElement>(".studio-chapter"),
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    const syncReel = () => {
      reel.dataset.playing = String(
        onScreen && !document.hidden && !reduced.matches,
      );
    };
    const reelObserver = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen && !reduced.matches) {
        // Native lazy loading may otherwise delay the far end of a long track.
        reel
          .querySelectorAll("img[loading=lazy]")
          .forEach((img) => img.setAttribute("loading", "eager"));
      }
      syncReel();
    });
    reelObserver.observe(reel);
    document.addEventListener("visibilitychange", syncReel);
    reduced.addEventListener("change", syncReel);
    let raf = 0,
      last = 0,
      target = 0,
      velocity = 0,
      pinned = false,
      dirty = true;
    function measure() {
      dirty = false;
      const vh = innerHeight;
      const bounds = hero.getBoundingClientRect();
      const length = Math.max(
        0,
        Math.round(bounds.height) - stage.offsetHeight,
      );
      pinned = length > 1;
      const scrolled = String(bounds.top < -24);
      if (page.dataset.scrolled !== scrolled) page.dataset.scrolled = scrolled;
      chapters[0].style.setProperty(
        "--join",
        length > 1 && -bounds.top > length * 0.56
          ? Math.min(0, -length - bounds.top) + "px"
          : "0px",
      );
      target = length > 1 ? clamp(-bounds.top / length) : 0;
      if (pinned && target < 0.977) {
        // The lower chapters do not need measuring during the opening shot.
        setActive(-1);
        return !last;
      }
      const sections = chapters.map((el) => el.getBoundingClientRect());
      const strip = reel.getBoundingClientRect();
      const transition = city.getBoundingClientRect();
      const total = page.offsetHeight - vh;
      if (!pinned) {
        chapters[0].style.pointerEvents = "";
        page.dataset.skyline = "false";
      }
      if (
        !reduced.matches &&
        transition.top < vh + 100 &&
        transition.bottom > -100
      ) {
        const u = clamp((vh - transition.top) / (vh + transition.height));
        // Finish the fold while all four panels and the caption are in view.
        const cut = ease(u, 0.39, 0.615);
        city.toggleAttribute("data-split", cut > 0);
        city.style.setProperty("--cut", String(cut));
        city.style.setProperty("--zoom", String(ease(u, 0.03, 0.615)));
      }
      if (strip.bottom >= 0 && strip.top <= vh && !reduced.matches) {
        const t = clamp((vh - strip.top) / (strip.height + vh));
        reel.style.setProperty("--open", String(ease(t, 0.02, 0.33)));
      }
      let id = -1;
      sections.forEach(({ top, bottom, height }, i) => {
        if (
          (top < vh * 0.43 && (i > 0 || !length || target > 0.98)) ||
          total + bounds.top < 2
        )
          id = tour[i];
        if (bottom < -100 || top > vh + 100) return;
        const el = chapters[i];
        const enter = reduced.matches || !i ? 1 : ease(1 - top / vh, 0, 0.36);
        const travel = reduced.matches
          ? 0
          : clamp((vh - top) / (vh + height)) - 0.5;
        el.style.setProperty("--enter", String(enter));
        el.style.setProperty(
          "--turn",
          String(reduced.matches || !i ? 0 : 1 - ease(1 - top / vh, 0, 0.64)),
        );
        el.style.setProperty("--shift", travel * 12 + "%");
        el.style.setProperty("--parallax", travel.toFixed(4));
      });
      setActive(strip.top < vh * 0.43 && strip.bottom > vh * 0.43 ? 3 : id);
      return (
        !length ||
        reduced.matches ||
        bounds.top < -length - Math.min(140, vh * 0.17) ||
        !last
      );
    }
    function frame(now: number) {
      raf = 0;
      const snap = dirty && measure();
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      // Exact critically damped step. Carry velocity through a reversal.
      const gap = journey.position - target,
        rate = 16.8;
      const impulse = velocity + rate * gap,
        decay = Math.exp(-rate * dt);
      let u = target + (gap + impulse * dt) * decay;
      velocity = (velocity - rate * impulse * dt) * decay;
      if (
        snap ||
        (Math.abs(u - target) < 0.0003 && Math.abs(velocity) < 0.008)
      ) {
        u = target;
        velocity = 0;
      } else raf = requestAnimationFrame(frame);
      const style = stage.style;
      if (
        journey.position === u &&
        journey.moving === !!raf &&
        style.getPropertyValue("--intro")
      )
        return;
      // Once the portrait covers the stage there is no change to the
      // underlying image. Do not submit extra GPU frames behind it.
      const visible = u < 0.97 || journey.position < 0.97;
      journey.moving = !!raf;
      journey.position = u;
      if (visible) journey.wake();

      style.setProperty("--intro", String(1 - ease(u, 0.012, 0.195)));
      style.setProperty("--float", String(ease(u, 0, 0.23)));
      style.setProperty(
        "--caption",
        String(ease(u, 0.39, 0.51) * (1 - ease(u, 0.64, 0.738))),
      );
      chapters[0].style.setProperty("--handoff", String(ease(u, 0.765, 0.97)));
      const composite = u > 0.47 && u < 1 ? "opacity, translate" : "";
      if (chapters[0].style.willChange !== composite)
        chapters[0].style.willChange = composite;
      chapters[0].style.pointerEvents = u < 0.92 && pinned ? "none" : "";
      const skyline = String(u < 0.4 && pinned);
      const night = String(u > 0.707 && pinned);
      if (page.dataset.skyline !== skyline) page.dataset.skyline = skyline;
      if (page.dataset.night !== night) page.dataset.night = night;
    }
    function request() {
      dirty = true;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    const observer = new ResizeObserver(request);
    [page, hero, stage, ...chapters].forEach((node) => observer.observe(node));
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    reduced.addEventListener("change", request);
    request();
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reduced.removeEventListener("change", request);
      observer.disconnect();
      reelObserver.disconnect();
      document.removeEventListener("visibilitychange", syncReel);
      reduced.removeEventListener("change", syncReel);
      cancelAnimationFrame(raf);
    };
  }, [journey]);
  return { root, journey, active };
}
