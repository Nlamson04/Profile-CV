import Link from "next/link";
import { useProposal } from "./useProposal";
import { proposals, type Proposal } from "@/data/proposals";
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { profile as p } from "@/data/profile";
import movies from "@/data/movies.json";
import { useLanguage } from "./Language";

const modes = [
  {
    vi: "Nội dung",
    en: "Content",
    formula: "cosine (TF-IDF)",
    note: {
      vi: "So sánh từ ngữ của hai phim. Từ hiếm xuất hiện ở cả hai có trọng số cao hơn những từ xuất hiện trong nhiều phim.",
      en: "Compare the words used to describe two films. Shared rare terms carry more weight than terms found in many films.",
    },
  },
  {
    vi: "Thể loại & đạo diễn",
    en: "Genre & director",
    formula: "0.6 × cosine + 0.1 × G + 0.15 × D",
    note: {
      vi: "G là số thể loại trùng nhau. D bằng 1 nếu cùng đạo diễn, bằng 0 trong các trường hợp còn lại. Các phim cùng ê-kíp có thể vượt lên dù phần tóm tắt khác nhau.",
      en: "G counts shared genres. D is 1 for the same known director and 0 otherwise. A director’s other work may move up even when the plots are different.",
    },
  },
  {
    vi: "Kết hợp",
    en: "Hybrid",
    formula: "0.5 × cosine + 0.25 × P + 0.25 × R",
    note: {
      vi: "P là độ phổ biến chia cho giá trị cao nhất trong tập phim. R là điểm người xem chia cho 10. Một phim rất nổi tiếng có thể lên đầu dù ít giống phim gốc.",
      en: "P divides popularity by the highest value in the dataset. R divides the average viewer rating by 10. A very popular title can rank first despite a weak plot match.",
    },
  },
];
export function Cinema() {
  const { lang: l } = useLanguage(),
    vi = l === "vi";
  const [film, choose] = useState(0),
    [method, setMethod] = useState(0);
  const movie = movies[film],
    results = movie.lists[method],
    mode = modes[method];
  return (
    <section className="cinema" id="cinema" aria-labelledby="reel-title">
      <div className="cinema-hero">
        <img
          src="/assets/projects/cinema-01.webp"
          alt=""
          fetchPriority="high"
        />
        <div>
          <span className="mono">
            TNUT &nbsp; / &nbsp; {vi ? "Khoa học dữ liệu" : "Data science"}
          </span>
          <h2 id="reel-title">
            {vi ? "Phim nào tiếp theo?" : "What to watch next?"}
          </h2>
          <p>
            {vi
              ? "Từ 4.803 bộ phim, một gợi ý có thể thay đổi chỉ vì cách tính điểm. Chọn một phim và thử ba cách xếp hạng bên dưới."
              : "With 4,803 films to choose from, changing a single scoring rule can change the first pick. Try the three ranking methods below."}
          </p>
          <div className="film-tools">
            {p.cinema.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="film-lab">
        <div className="controls">
          <label htmlFor="sample-film" className="mono">
            {vi ? "Phim bạn đã xem" : "Start with a film"}
          </label>
          <div className="film-select">
            <select
              value={film}
              onChange={(e) => choose(+e.target.value)}
              id="sample-film"
            >
              {movies.map((m, i) => (
                <option value={i} key={m.title}>
                  {m.title}
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
          <div
            className="mode-options"
            role="group"
            aria-label={vi ? "Cách tính điểm" : "Ranking method"}
          >
            {modes.map((m, i) => (
              <button
                key={m.en}
                aria-pressed={i === method}
                onClick={() => setMethod(i)}
              >
                {m[l]}
              </button>
            ))}
          </div>
          <p>{mode.note[l]}</p>
          <code>{mode.formula}</code>
        </div>
        <div className="results" aria-live="polite" aria-atomic="true">
          <div className="mono">
            <span>
              {vi ? "Gợi ý cho" : "Similar to"} {movie.title}
            </span>
            <span>{vi ? "Điểm" : "Score"}</span>
          </div>
          <ol key={movie.title + method}>
            {results.map((r, i) => (
              <li key={r.title + i}>
                <small>0{i + 1}</small>
                <span>
                  {r.title} <em>{r.year}</em>
                </span>
                <b>{r.score.toFixed(1)}</b>
                <i style={{ width: r.score + "%" }} />
              </li>
            ))}
          </ol>
          <p>
            {vi
              ? "Bản thử dùng 8 phim mẫu. Mỗi danh sách lấy 5 kết quả đầu từ 4.803 phim. Điểm dùng để xếp hạng, không đo độ chính xác."
              : "Eight sample inputs, each showing five results from 4,803 films. Scores indicate ranking, not prediction accuracy."}
          </p>
        </div>
      </div>
      <details className="pipeline">
        <summary>
          {vi
            ? "Mình xây dựng hệ gợi ý như thế nào?"
            : "How I built the recommender"}
          <ArrowDownRight />
        </summary>
        <div>
          {(vi
            ? [
                [
                  "Chuẩn bị dữ liệu",
                  "Mình nối bảng phim và bảng ê-kíp theo ID, thay phần tóm tắt bị thiếu bằng chuỗi rỗng và tách JSON để lấy đạo diễn cùng tối đa sáu diễn viên mỗi phim.",
                ],
                [
                  "Tính trước để truy vấn nhanh",
                  "Mình dùng TF-IDF để mã hóa nội dung rồi tính ma trận cosine. API Flask đọc một hàng, loại chính phim được chọn và xếp hạng 12 kết quả. Đổi lại, số ô lưu trữ tăng theo bình phương số phim.",
                ],
                [
                  "Kiểm tra điểm yếu",
                  "Thử Interstellar ở chế độ kết hợp. Minions có thể đứng đầu do điểm phổ biến lớn. Mình muốn kiểm tra tác động của trọng số trên một tập lựa chọn có phản hồi của người xem.",
                ],
                [
                  "Phân tích tài chính",
                  "Mình chỉ dùng phim có ngân sách và doanh thu lớn hơn 0 để chạy K-Means với ba cụm. Việc phân nhóm này phục vụ phân tích kinh phí và tách biệt với điểm gợi ý.",
                ],
              ]
            : [
                [
                  "Data preparation",
                  "I joined movies and credits by ID, filled missing overviews with empty strings and parsed JSON for the director and up to six actors per title.",
                ],
                [
                  "Precomputing similarities",
                  "I encoded film descriptions with TF-IDF and computed a cosine matrix. Flask reads one row, excludes the seed movie and returns 12 results. Storing all pairs means quadratic storage growth.",
                ],
                [
                  "Testing a limitation",
                  "Try Interstellar in hybrid mode. Minions can come first because of its popularity. I’d test weight changes with a set of recommendations rated by viewers.",
                ],
                [
                  "Financial analysis",
                  "I used only films with positive budgets and revenues for a three-cluster K-Means analysis. This is a separate analysis of film finances and does not feed into recommendations.",
                ],
              ]
          ).map(([h, b]) => (
            <article key={h}>
              <h3>{h}</h3>
              <p>{b}</p>
            </article>
          ))}
        </div>
      </details>
    </section>
  );
}

function Example({ example }: { example: Proposal["example"] }) {
  const { lang } = useLanguage(),
    vi = lang === "vi";
  const [value, setValue] = useState(example.initial);
  const [label, note] = example[lang];
  return (
    <div className="calculation">
      <h4>{vi ? "Thử với dữ liệu mẫu" : "Try a worked example"}</h4>
      <p>{note}</p>
      <label htmlFor="idea-input">
        {label}
        <b>{value}</b>
      </label>
      <input
        id="idea-input"
        type="range"
        min={example.min}
        max={example.max}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
      <output htmlFor="idea-input">{example.calculate(value, vi)}</output>
    </div>
  );
}
export function Future() {
  const { lang: l, t } = useLanguage(),
    vi = l === "vi";
  const { index, item, select } = useProposal(),
    copy = item[l];
  return (
    <section id="future" className="future" aria-labelledby="future-head">
      <div className="future-head">
        <h2 id="future-head">{t("futureProjects")}</h2>
      </div>
      <div className="future-layout">
        <div
          className="future-picker"
          role="group"
          aria-label={vi ? "Chọn ý tưởng" : "Choose a concept"}
        >
          {proposals.map((idea, i) => (
            <button
              key={idea.slug}
              aria-pressed={index === i}
              aria-controls="proposal-detail"
              onClick={() => select(idea.slug)}
            >
              <span className="mono">0{i + 1}</span>
              <span>
                {idea.name}
                <small>{idea[l][0]}</small>
              </span>
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
        <article id="proposal-detail" className="experiment" key={item.slug}>
          <div
            className={"lab-image lab-" + index}
            role="img"
            aria-label={copy[0]}
          />
          <div className="lab-copy">
            <div aria-live="polite">
              <small className="mono">
                {vi ? "Ý tưởng" : "Concept"} &nbsp; / &nbsp; {item.name}
              </small>
              <h3>{copy[0]}</h3>
              <p>{copy[1]}</p>
              <strong>{item.stack}</strong>
            </div>
            <section>
              <h4>{vi ? "Nguyên lý" : "How it works"}</h4>
              <p>{item.theory[l]}</p>
            </section>
            <Example example={item.example} />
            <section>
              <h4>{vi ? "Bản thử đầu tiên" : "First prototype"}</h4>
              <p>{copy[2]}</p>
            </section>
            <section>
              <h4>{vi ? "Cách đánh giá" : "Evaluation plan"}</h4>
              <p>{copy[3]}</p>
            </section>
          </div>
          <Link
            className="btn solid discuss-link"
            href={"/contact?project=" + item.slug + "#discuss"}
          >
            {vi ? "Trao đổi về " : "Discuss "}
            {item.name} <ArrowUpRight size={18} />
          </Link>
        </article>
      </div>
    </section>
  );
}
