import { useState } from "react";
import { useLanguage } from "./Language";

// Chapter boundaries, landing points and depth track from AETHER's src/story.ts.
// Use integer thousandths for exact boundary checks, including the 74.5% jump.
const chapters = [
  { start: 0, land: 0, image: "scene-mat-bien", vi: "Mặt biển", en: "Surface" },
  {
    start: 180,
    land: 300,
    image: "scene-tang-nuoc",
    vi: "Tầng nước",
    en: "Descent",
  },
  { start: 400, land: 510, image: "aether-04", vi: "Đáy sâu", en: "Seabed" },
  {
    start: 620,
    land: 745,
    image: "scene-buong-phat",
    vi: "Buồng phát",
    en: "Transmitter",
  },
  { start: 820, land: 1000, image: "scene-hoi-am", vi: "Hồi âm", en: "Echo" },
];
const track = [
  [0, 0],
  [130, 0],
  [180, 25],
  [310, 870],
  [400, 2530],
  [490, 3840],
  [800, 3840],
  [890, 1480],
  [950, 0],
  [1000, 0],
];
function depthAt(x: number) {
  const i = track.findIndex(([at]) => at > x);
  if (i < 1) return 0;
  const [a, v] = track[i - 1],
    [b, w] = track[i],
    s = (x - a) / (b - a);
  return Math.round(v + (w - v) * s * s * (3 - 2 * s));
}
const points = Array.from(
  { length: 201 },
  (_, i) => i * 5 + "," + (10 + depthAt(5 * i) / 48),
).join(" ");
export default function Architecture() {
  const [position, move] = useState(510);
  const { lang: l } = useLanguage();
  const vi = l === "vi";
  const index = chapters.filter((c) => position >= c.start).length - 1;
  const scene = chapters[index];
  const depth = depthAt(position);
  const percent = (position / 10).toLocaleString(vi ? "vi-VN" : "en-US") + "%";
  const meters = depth.toLocaleString(vi ? "vi-VN" : "en-US") + " m";
  const steps = vi
    ? [
        [
          "Đọc thao tác cuộn",
          "GSAP ScrollTrigger đổi vị trí cuộn thành một số từ 0 đến 1. Thanh trượt trong bản demo mô phỏng giá trị này.",
        ],
        [
          "Chọn cảnh và tính độ sâu",
          "Mỗi chương bắt đầu ở một mốc cuộn. Giữa hai mốc độ sâu, hàm depthAt làm chuyển động lặn chậm lại ở hai đầu.",
        ],
        [
          "Đồng bộ hình ảnh",
          "Three.js điều khiển camera, React hiển thị tên chương và số mét. Cả hai cùng đọc một giá trị nên vẫn khớp khi cuộn ngược.",
        ],
      ]
    : [
        [
          "Read the scroll position",
          "GSAP ScrollTrigger converts page position to a value between 0 and 1. The slider simulates this input.",
        ],
        [
          "Find the scene and depth",
          "Each chapter starts at a scroll threshold. Between depth markers, depthAt eases the descent at both ends.",
        ],
        [
          "Keep the view in sync",
          "Three.js drives the camera while React shows the chapter and depth. Both read the same value, even when scrolling back.",
        ],
      ];
  return (
    <div className="demo">
      <div className="process">
        <h3>
          {vi
            ? "Một lần cuộn thay đổi cảnh lặn thế nào?"
            : "How does scrolling control the dive?"}
        </h3>
        <ol>
          {steps.map(([title, note], i) => (
            <li key={i}>
              <span className="mono">0{i + 1}</span>
              <div>
                <h4>{title}</h4>
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="dive">
        <div className="ocean">
          {chapters.map((c, i) => (
            <img
              key={c.image}
              alt=""
              loading="lazy"
              className={index === i ? "current" : ""}
              src={"/assets/projects/" + c.image + ".webp"}
            />
          ))}
          <div className="scene-label">
            <span className="mono">AETHER &nbsp; / &nbsp; 0{index + 1}</span>
            <strong>{scene[l]}</strong>
          </div>
          <output htmlFor="dive-position" aria-live="off">
            {meters}
          </output>
        </div>
        <div className="dive-control">
          <label htmlFor="dive-position">
            {vi ? "Vị trí cuộn" : "Scroll position"}
            <b>{percent}</b>
          </label>
          <div className="depth-track">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 100"
              preserveAspectRatio="none"
            >
              <polyline
                vectorEffect="non-scaling-stroke"
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
            <span
              style={{ left: position / 10 + "%", top: 10 + depth / 48 + "%" }}
            />
          </div>
          <input
            id="dive-position"
            type="range"
            min="0"
            max="1000"
            step="1"
            value={position}
            aria-valuetext={[percent, scene[l], meters].join(", ")}
            onChange={(e) => move(e.currentTarget.valueAsNumber)}
          />
          <div className="chapters">
            {chapters.map((c, i) => (
              <button
                type="button"
                key={c.image}
                onClick={() => move(c.land)}
                aria-pressed={i === index}
              >
                {c[l]}
              </button>
            ))}
          </div>
        </div>
        <p>
          {vi
            ? "Mô phỏng bằng ảnh tĩnh và công thức tính độ sâu của AETHER."
            : "Simulation using stills and the original depth function from AETHER."}
        </p>
      </div>
    </div>
  );
}
