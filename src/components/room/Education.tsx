import { ArrowUpRight } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { profile } from "@/data/profile";
import { useLanguage } from "../Language";
import { Photograph } from "./StudioArt";

import {
  academic,
  academicUrl,
  coursework,
  degree,
  repoUrl,
  subjects,
} from "@/data/education";

export function Education({
  label,
  number,
  id,
}: {
  label: string;
  number: string;
  id: string;
}) {
  const { lang } = useLanguage(),
    vi = lang === "vi";
  const diagram = vi
    ? "Sơ đồ cơ sở dữ liệu ngân hàng"
    : "Banking database schema";
  const school = degree.school[lang];
  const facts = [
    [vi ? "Trình độ" : "Degree", degree.level[lang]],
    [vi ? "Lớp" : "Class", profile.cohort],
    [vi ? "MSSV" : "Student ID", degree.studentId],
    ["GPA", degree.gpa],
    [vi ? "Học lực" : "Academic standing", degree.standing[lang]],
  ];
  const account = degree.account[lang];
  const blank = vi ? "Mở trong thẻ mới" : "Open in a new tab";
  return (
    <section
      className="studio-chapter"
      id={id}
      data-section="8"
      data-dark="false"
      aria-label={label}
      tabIndex={-1}
    >
      <div className="studio-layout">
        <div className="studio-indexline">
          <span>{number}</span>
          {label}
        </div>
        <div className="degree">
          <div className="studio-meta">
            <span>{school}</span>
          </div>
          <h2>{degree.major[lang]}</h2>
          <p>{degree.specialization[lang]}</p>
          <dl>
            {facts.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <a
            className="degree-github"
            href={academicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={account + " · " + academic + " · " + blank}
          >
            <SiGithub size={22} />
            <span>
              {account}
              <strong>github.com/{academic}</strong>
            </span>
            <ArrowUpRight size={20} />
          </a>
        </div>
        <figure className="degree-diagram">
          <Photograph
            wide
            src="/assets/projects/tnut-01.webp"
            title={diagram}
          />
          <figcaption>
            <span>{diagram}</span>
            <small>SQL Server</small>
          </figcaption>
        </figure>
        <div className="degree-list">
          <h3>{vi ? "Chuyên môn và học phần" : "Skills and coursework"}</h3>
          <ul>
            {subjects.map((subject) => (
              <li key={subject.en[0]}>
                <h4>{subject[lang][0]}</h4>
                <p>{subject[lang][1]}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="degree-list">
          <h3>
            {vi
              ? "Bài tập và đồ án tiêu biểu"
              : "Selected assignments and projects"}
          </h3>
          <ul>
            {coursework.map((item) => {
              const source =
                item.owner === academic
                  ? vi
                    ? "Kho học tập"
                    : "Coursework"
                  : vi
                    ? "Kho cá nhân"
                    : "Personal";
              return (
                <li key={item.name}>
                  <a
                    className="degree-repo"
                    href={repoUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      item.name +
                      " · GitHub · " +
                      source +
                      " · " +
                      item.owner +
                      " · " +
                      blank
                    }
                  >
                    <small>
                      {source} · {item.owner}
                    </small>
                    <h4>
                      {item.name}
                      <ArrowUpRight size={19} />
                    </h4>
                    <p>{item[lang]}</p>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
