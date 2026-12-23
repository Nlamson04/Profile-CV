import { useEffect, useRef, useState } from "react";
import {
  Box,
  Braces,
  PanelsTopLeft,
  Network,
  Database,
  CloudUpload,
} from "lucide-react";
import { useLanguage } from "../Language";
import { profile, type Project } from "@/data/profile";
import { supportsGL } from "../BlueprintReveal";
import type { renderSkills } from "./GridDriver";

const fallback = [Braces, PanelsTopLeft, Database, Box, CloudUpload, Network];
type Choice = { row: number; change: (n: number) => void };

export function SkillSelector({ row, change }: Choice) {
  const { lang } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof renderSkills> | null>(null);
  const current = useRef(row);
  useEffect(() => {
    current.current = row;
    scene.current?.select(row);
  }, [row]);
  useEffect(() => {
    const host = root.current!,
      reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let generation = 0,
      near = false;
    function clear() {
      generation++;
      host.removeAttribute("data-live");
      scene.current?.dispose();
      scene.current = null;
      host.querySelector("canvas")?.remove();
    }
    function update() {
      if (reduced.matches) {
        clear();
        return;
      }
      if (!near || scene.current || !supportsGL()) return;
      const id = ++generation;
      import("./GridDriver")
        .then(({ renderSkills }) => {
          if (generation !== id) return;
          const canvas = document.createElement("canvas");
          canvas.setAttribute("aria-hidden", "true");
          host.append(canvas);
          scene.current = renderSkills(canvas, clear);
          scene.current.select(current.current);
        })
        .catch(() => {
          if (id === generation) clear();
        });
    }
    const watch = new IntersectionObserver(
      (entries) => {
        near = entries[entries.length - 1].isIntersecting;
        update();
      },
      { rootMargin: "1050px" },
    );
    watch.observe(host);
    reduced.addEventListener("change", update);
    return () => {
      watch.disconnect();
      reduced.removeEventListener("change", update);
      clear();
    };
  }, []);
  return (
    <div ref={root} className="studio-skills">
      <div className="studio-options">
        {profile.competencies.map((opt, i) => {
          const Glyph = fallback[i];
          return (
            <button
              key={opt.title.en}
              aria-label={opt.title[lang]}
              aria-pressed={row === i}
              onClick={() => change(i)}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible"))
                  scene.current?.point(i);
              }}
              onBlur={() => scene.current?.point(-1)}
              onPointerMove={(e) => {
                if (e.pointerType === "touch") return;
                const b = e.currentTarget.getBoundingClientRect();
                scene.current?.point(
                  i,
                  (e.clientX - b.left) / b.width - 0.5,
                  (e.clientY - b.top) / b.height - 0.5,
                );
              }}
              onPointerLeave={() => scene.current?.point(-1)}
              onPointerCancel={() => scene.current?.point(-1)}
            >
              <Glyph size={42} />
              <span aria-hidden="true">{opt.title[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProjectFilm({
  work,
  row,
  change,
}: Choice & { work: Project[] }) {
  const { lang } = useLanguage();
  const windowRef = useRef<HTMLDivElement>(null);
  const [still, reduce] = useState(false);
  const until = useRef(0);
  function hold(ms = 950) {
    until.current = performance.now() + ms;
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    const update = () => reduce(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  // Never tie playback to hover or persistent focus. The reel is independent
  // of the case study, including when its picture opens in a modal.
  useEffect(() => {
    const view = windowRef.current!;
    if (still || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let raf = 0,
      last = 0,
      width = 0,
      offset = 0,
      visible = false;
    const track = view.firstElementChild as HTMLElement;
    function animate(t: number) {
      if (t < until.current) {
        last = 0;
        raf = requestAnimationFrame(animate);
        return;
      }
      // Re-sync after a manual gesture or resize; avoid a layout read on
      // every automatic frame while the surrounding page is also moving.
      if (!last) offset = view.scrollLeft;
      else if (width) {
        offset = (offset + Math.min(56, t - last) * 0.06) % width;
        view.scrollLeft = offset;
      }
      last = t;
      raf = requestAnimationFrame(animate);
    }
    function activate() {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden) raf = requestAnimationFrame(animate);
    }
    const size = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      last = 0;
    });
    size.observe(track);
    const watch = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      activate();
    });
    watch.observe(view);
    document.addEventListener("visibilitychange", activate);
    return () => {
      watch.disconnect();
      size.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", activate);
    };
  }, [still]);
  function expose(index: number) {
    const view = windowRef.current!,
      strip = view.firstElementChild as HTMLElement;
    const size = strip.getBoundingClientRect().width / work.length;
    const x = index * size;
    const start = view.scrollLeft,
      end = start + view.clientWidth;
    if (
      [x, x + size * work.length].some(
        (left) => left >= start - 1 && left + size <= end + 1,
      )
    )
      return;
    // Let buttons and keyboard navigation finish centering the still
    // before resuming the automatic reel.
    if (!still) hold();
    view.scrollTo({
      left: Math.max(0, x + size / 2 - view.clientWidth / 2),
      behavior: still ? "instant" : "smooth",
    });
  }
  useEffect(() => {
    expose(row);
  }, [row, still]);
  return (
    <div className="studio-film">
      <div
        className="studio-film-window"
        ref={windowRef}
        onPointerDown={() => hold(1600)}
        onPointerUp={() => hold()}
        onPointerCancel={() => hold()}
        onTouchMove={() => hold(1400)}
        onTouchEnd={() => hold()}
        onWheel={(e) => {
          if (e.deltaX) hold();
        }}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) hold(2400);
        }}
        onKeyDown={() => hold(2400)}
      >
        {[false, true].map((copy) => (
          <div
            key={String(copy)}
            className={copy ? "studio-echo" : "studio-gallery"}
            aria-hidden={copy || undefined}
          >
            {work.map((project, j) => (
              <button
                key={project.slug}
                tabIndex={copy ? -1 : 0}
                onMouseDown={copy ? (e) => e.preventDefault() : undefined}
                title={project.title[lang]}
                aria-pressed={j === row}
                onClick={() => {
                  hold();
                  change(j);
                  if (copy)
                    windowRef.current
                      ?.querySelectorAll<HTMLButtonElement>(
                        ".studio-gallery button",
                      )
                      [j].focus({ preventScroll: true });
                }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  e.preventDefault();
                  const i =
                    (j + (e.key === "ArrowLeft" ? -1 : 1) + work.length) %
                    work.length;
                  windowRef.current
                    ?.querySelectorAll<HTMLButtonElement>(
                      ".studio-gallery button",
                    )
                    [i].focus({ preventScroll: true });
                  expose(i);
                }}
              >
                <img
                  src={"/assets/projects/" + project.images[0] + ".webp"}
                  alt={project.title[lang]}
                  loading="lazy"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
