import { memo, useEffect, useRef, useState } from "react";
import {
  SiPython,
  SiTypescript,
  SiNodedotjs,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiGsap,
  SiMysql,
  SiNodered,
  SiThreedotjs,
  SiBlender,
  SiDocker,
  SiNginx,
  SiCloudflare,
  SiVercel,
  SiPandas,
  SiScikitlearn,
  SiGithubcopilot,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { DiMsqlServer } from "react-icons/di";
import { ArrowUpRight } from "lucide-react";
import gravity from "@/assets/images/icons/antigravity.png";
import { profile } from "@/data/profile";

import { supportsGL } from "../BlueprintReveal";
import type { renderMarks } from "./Relief";

// Some of these techniques have no brand mark. Give them a visual description
// (a request and response, a prism, weighted terms and three clusters).
const Requests = () => (
  <svg viewBox="0 0 24 24">
    <path d="M1 5H16V1L24 7L16 13V9H1ZM23 15H8V11L0 17L8 23V19H23Z" />
  </svg>
);
const Cube = () => (
  <svg viewBox="0 0 24 24">
    <path d="M12 0 23 6 12 12 1 6ZM1 8 11 13.5V24L1 18ZM13 13.5 23 8V18L13 24Z" />
  </svg>
);
const Prism = () => (
  <svg viewBox="0 0 24 24">
    <path d="M12 0 10 16 0 21ZM14 2 24 21 12 16ZM3 22 11 18 21 22Z" />
  </svg>
);
const Terms = () => (
  <svg viewBox="0 0 24 24">
    <path d="M0 2H23V6H0ZM0 10H14V14H0ZM0 18H8V22H0ZM17 10H20V14H17Z" />
  </svg>
);
const Clusters = () => (
  <svg viewBox="0 0 24 24">
    {[
      [12, 4],
      [16, 1.8],
      [8, 2],
      [9, 8],
      [3, 14],
      [4, 20],
      [8, 16],
      [9, 22],
      [19, 16],
      [17, 21],
      [22, 20],
      [22, 11],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={i % 4 === 0 ? 2.55 : 1.6} />
    ))}
  </svg>
);

const StaticMark = memo(function StaticMark({
  group,
  index,
}: {
  group: number;
  index: number;
}) {
  const [Glyph] = marks[group][index];
  return <Glyph />;
});
const marks = [
  [
    [SiPython, "#60baff"],
    [FaJava, "#ff7050"],
    [SiNodedotjs, "#8ee765"],
    [SiTypescript, "#489eff"],
  ],
  [
    [SiReact, "#61dbfb"],
    [SiNextdotjs, "#fafcff"],
    [SiTailwindcss, "#38d6f5"],
    [SiGsap, "#b9fc36"],
  ],
  [
    [Requests, "#f3b87d"],
    [SiMysql, "#76d7ff"],
    [DiMsqlServer, "#ff6d77"],
    [SiNodered, "#ff5668"],
  ],
  [
    [SiThreedotjs, "#f1fbff"],
    [Cube, "#bf9cff"],
    [Prism, "#5de8ff"],
    [SiBlender, "#ff8d31"],
  ],
  [
    [SiDocker, "#41acff"],
    [SiNginx, "#44d675"],
    [SiCloudflare, "#ff9d38"],
    [SiVercel, "#f5fcff"],
  ],
  [
    [SiPandas, "#d5beff"],
    [SiScikitlearn, "#ffb65e"],
    [Terms, "#55ccfc"],
    [Clusters, "#64e1cd"],
  ],
] as const;

export function TechnologyMarks({ row }: { row: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [warm, setWarm] = useState(false);
  const scene = useRef<ReturnType<typeof renderMarks> | null>(null);
  useEffect(() => {
    const el = host.current!,
      reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let generation = 0,
      near = false;
    function release() {
      ++generation;
      scene.current?.dispose();
      scene.current = null;
      el.removeAttribute("data-live");
      el.querySelector("canvas")?.remove();
    }
    function sync() {
      if (reduced.matches) {
        setWarm(false);
        release();
        return;
      }
      if (!near || scene.current || !supportsGL()) return;
      const version = ++generation;
      import("./Relief")
        .then(({ renderMarks }) => {
          if (version !== generation) return;
          const canvas = document.createElement("canvas");
          canvas.setAttribute("aria-hidden", "true");
          el.append(canvas);
          scene.current = renderMarks(el, release);
          scene.current.refresh();
          setWarm(true);
        })
        .catch(() => {
          if (version === generation) release();
        });
    }
    const watch = new IntersectionObserver(
      (entries) => {
        near = entries[entries.length - 1].isIntersecting;
        sync();
      },
      { rootMargin: "1100px" },
    );
    watch.observe(el);
    reduced.addEventListener("change", sync);
    return () => {
      watch.disconnect();
      reduced.removeEventListener("change", sync);
      release();
    };
  }, []);
  useEffect(() => {
    scene.current?.refresh();
  }, [row]);
  useEffect(() => {
    if (warm) scene.current?.preload();
  }, [warm]);
  return (
    <div
      ref={host}
      className="studio-tech"
      onPointerLeave={() => scene.current?.point(-1)}
    >
      {profile.competencies.flatMap((group, k) =>
        k !== row && !warm
          ? []
          : group.tools.map((name, i) => {
              const [, color] = marks[k][i];
              return (
                <div
                  key={name}
                  hidden={k !== row}
                  style={{ color }}
                  onPointerEnter={() => scene.current?.point(i)}
                  onPointerDown={() => scene.current?.point(i)}
                  onPointerCancel={() => scene.current?.point(-1)}
                >
                  <span aria-hidden="true" data-brand={name} data-tint={color}>
                    <StaticMark group={k} index={i} />
                  </span>
                  {k === row && <small>{name}</small>}
                </div>
              );
            }),
      )}
    </div>
  );
}

function ToolMark({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 100 100" fill="none">
          <defs>
            <linearGradient id="studio-codex" x1="0" y1="0" x2=".2" y2="1">
              <stop stopColor="#6ad7ff" />
              <stop offset="1" stopColor="#0955df" />
            </linearGradient>
          </defs>
          <path
            d="M25 79C-1 77-2 42 18 36C23 11 60 7 72 29C100 28 103 70 80 76C73 90 50 94 39 81Z"
            fill="url(#studio-codex)"
          />
          <path
            d="m30 39 13 13-13 13m21 0h17"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 1:
      return <SiGithubcopilot color="#161c31" />;
    case 2:
      return <img src={gravity.src} alt="" />;
    default:
      return <SiBlender color="#ea760d" />;
  }
}

export function Tools({
  row,
  change,
}: {
  row: number;
  change: (n: number) => void;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const active = preview ?? row;
  return (
    <>
      <div
        className="studio-brand"
        role="img"
        aria-label={profile.workflow[active].name}
      >
        <div key={active}>
          <span>
            <ToolMark index={active} />
          </span>
        </div>
      </div>
      <div
        className="studio-options"
        onPointerLeave={() => setPreview(null)}
        onBlur={() => setPreview(null)}
      >
        {profile.workflow.map((tool, i) => (
          <button
            key={tool.name}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") setPreview(i);
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setPreview(i);
            }}
            onClick={() => {
              setPreview(null);
              change(i);
            }}
            aria-pressed={row === i}
          >
            <small>0{i + 1}</small>
            {tool.name}
            <ArrowUpRight size={24} />
          </button>
        ))}
      </div>
    </>
  );
}
