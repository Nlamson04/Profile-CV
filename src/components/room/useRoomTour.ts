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
    const lead = stage.querySelector<HTMLElement>(".studio-lead")!;
    const sign = stage.querySelector<HTMLElement>(".studio-sign")!;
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
    // Decode the long horizontal rows ahead of entry, not all on the frame
    // where the film and its perspective transition first become visible.
    const warmReel = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || reduced.matches) return;
        warmReel.disconnect();
        reel.querySelectorAll("img[loading=lazy]").forEach((img) => {
          img.setAttribute("decoding", "async");
          img.setAttribute("loading", "eager");
        });
      },
      { rootMargin: "900px 0px" },
    );
    warmReel.observe(reel);
    const reelObserver = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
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
      geometryDirty = true,
      dirty = true;
    // All of these are direct children of the same positioned main.
    // Cache untransformed layout, including when the first chapter is translated.
    const rect = (el: HTMLElement) => ({
      top: el.offsetTop,
      height: el.offsetHeight,
    });
    function layout() {
      return {
        origin: hero.getBoundingClientRect().top + scrollY,
        length: Math.max(0, hero.offsetHeight - stage.offsetHeight),
        height: page.offsetHeight,
        sections: chapters.map(rect),
        city: rect(city),
        reel: rect(reel),
      };
    }
    let boxes: ReturnType<typeof layout>;
    let current = -1;
    function select(id: number) {
      if (current === id) return;
      current = id;
      setActive(id);
    }
    function measure() {
      dirty = false;
      if (geometryDirty) {
        boxes = layout();
        geometryDirty = false;
      }
      const vh = innerHeight;
      const { length, sections } = boxes;
      const y = scrollY - boxes.origin;
      pinned = length > 1;
      const scrolled = String(y > 24);
      if (page.dataset.scrolled !== scrolled) page.dataset.scrolled = scrolled;
      target = pinned ? clamp(y / length) : 0;
      const join = pinned && target > 0.56 ? Math.min(0, y - length) : 0;
      chapters[0].style.translate = join ? "0 " + join + "px" : "";
      if (pinned && target < 0.977) {
        select(-1);
        return !last;
      }
      const stripTop = boxes.reel.top - y;
      const stripBottom = stripTop + boxes.reel.height;
      const cityTop = boxes.city.top - y;
      const total = boxes.height - vh;
      if (!pinned) {
        chapters[0].style.pointerEvents = "";
        page.dataset.skyline = "false";
      }
      if (
        !reduced.matches &&
        cityTop < vh + 100 &&
        cityTop + boxes.city.height > -100
      ) {
        const u = clamp((vh - cityTop) / (vh + boxes.city.height));
        // Finish the fold while all four panels and the caption are in view.
        const cut = ease(u, 0.39, 0.615);
        city.toggleAttribute("data-split", cut > 0);
        city.style.setProperty("--cut", String(cut));
        city.style.setProperty("--zoom", String(ease(u, 0.03, 0.615)));
      }
      if (stripBottom >= 0 && stripTop <= vh && !reduced.matches) {
        const t = clamp((vh - stripTop) / (boxes.reel.height + vh));
        reel.style.setProperty("--open", String(ease(t, 0.02, 0.33)));
      }
      let id = -1;
      sections.forEach(({ top: offset, height }, i) => {
        const top = offset - y + (i === 0 ? join : 0);
        if (
          (top < vh * 0.43 && (i > 0 || !length || target > 0.98)) ||
          total - y < 2
        )
          id = tour[i];
        if (top + height < -100 || top > vh + 100) return;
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
        const parallax = travel.toFixed(4);
        if (el.style.getPropertyValue("--parallax") !== parallax)
          el.style.setProperty("--parallax", parallax);
      });
      select(stripTop < vh * 0.43 && stripBottom > vh * 0.43 ? 3 : id);
      return (
        !length ||
        reduced.matches ||
        y > length + Math.min(140, vh * 0.17) ||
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
      const style = lead.style;
      if (
        journey.position === u &&
        journey.moving === !!raf &&
        style.getPropertyValue("--intro")
      )
        return;
      // Once the portrait covers the stage there is no change to the
      // underlying image. Do not submit extra GPU frames behind it.
      const visible = u < 0.935 || journey.position < 0.935;
      journey.moving = !!raf;
      journey.position = u;
      if (visible) journey.wake();

      style.setProperty("--intro", String(1 - ease(u, 0.012, 0.195)));
      style.setProperty("--float", String(ease(u, 0, 0.23)));
      sign.style.setProperty(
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

    function resize() {
      geometryDirty = true;
      request();
    }
    const observer = new ResizeObserver(resize);
    [page, hero, stage, city, reel, ...chapters].forEach((node) =>
      observer.observe(node),
    );
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", resize);
    request();
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", resize);
      observer.disconnect();
      warmReel.disconnect();
      reelObserver.disconnect();
      document.removeEventListener("visibilitychange", syncReel);
      reduced.removeEventListener("change", syncReel);
      cancelAnimationFrame(raf);
    };
  }, [journey]);
  return { root, journey, active };
}
