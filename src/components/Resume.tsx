"use client";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { profile as p } from "@/data/profile";
import {
  academic,
  academicUrl,
  coursework,
  degree,
  repoUrl,
} from "@/data/education";
import { SwitchLang, useLanguage } from "./Language";
export default function Resume() {
  const { lang: l, t } = useLanguage();
  return (
    <main className="resume">
      <nav className="print-tools">
        <Link href="/">
          <ArrowLeft size={18} />
          {t("home")}
        </Link>
        <SwitchLang />
        <button className="btn solid" onClick={() => window.print()}>
          <Printer size={16} />
          {t("print")}
        </button>
      </nav>
      <article className="paper">
        <div className="resume-head">
          <div>
            <h1>{p.name[l]}</h1>
            <p>{p.targetLevel[l]}</p>
            <div className="resume-links">
              <a href={"mailto:" + p.email}>{p.email}</a>
              {p.showPhonePrint && <a href={"tel:" + p.phone}>{p.phone}</a>}
              <a href={p.github}>{p.github.slice(8)}</a>
              <a href={p.domain}>{p.domain.slice(8)}</a>
              {p.linkedinUrl && <a href={p.linkedinUrl}>LinkedIn</a>}
            </div>
          </div>
          <div className="resume-photo">
            <img src={p.portrait} alt={p.name[l]} width="896" height="1120" />
          </div>
        </div>
        <p className="resume-intro">{p.resumeIntro[l]}</p>
        <h2>{t("education")}</h2>
        <strong>{degree.school[l]}</strong>
        <p>
          {degree.level[l]} · {degree.major[l]} · {degree.specialization[l]} ·{" "}
          {p.cohort} · {l === "vi" ? "MSSV" : "Student ID"} {degree.studentId}
          <br />
          GPA {degree.gpa} · {degree.standing[l]} ·{" "}
          <a href={academicUrl}>
            {degree.account[l]} · github.com/{academic}
          </a>
          <br />
          {l === "vi" ? "Kho bài tập" : "Coursework"}
          {coursework.map((item) => (
            <a key={item.name} href={repoUrl(item)}>
              {" "}
              · <u>{item.name}</u>
            </a>
          ))}
        </p>
        <h2>{t("practice")}</h2>
        <div className="resume-practice">
          {p.practice.map((role) => (
            <section key={role.type}>
              <div className="role-title">
                <h3>{role.role}</h3>
                <span>{role.dates}</span>
              </div>
              <div className="role-scope">
                {role.type} · {role.scope[l]}
              </div>
              <ul>
                {role.entries.map((entry) => (
                  <li key={entry.title.en}>
                    <strong>
                      {entry.badge !== role.type && entry.badge !== "Coursework"
                        ? entry.badge + " · "
                        : ""}
                      {entry.title[l]}.
                    </strong>{" "}
                    {entry.text[l]}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="cv-end">
          {p.role[l]} &nbsp; · &nbsp; {p.name[l]}
          <span>01 / 02</span>
        </div>
      </article>
      <article className="paper">
        <div className="cv-secondary">
          <strong>{p.name[l]}</strong>
          <a href={"mailto:" + p.email}>{p.email}</a>
        </div>
        <h2>{t("skills")}</h2>
        <div className="resume-skills">
          <strong>{t("tooling")}</strong>
          <b>
            {p.runtimes
              .map((r) => [r.name, ...(r.frameworks || [])].join(" · "))
              .join(" / ")}
          </b>
        </div>
        {p.skills.map((s) => (
          <div className="resume-skills" key={s.title.en}>
            <strong>{s.title[l]}</strong>
            <span>{s.body[l]}</span>
          </div>
        ))}
        <h2>{t("projects")}</h2>
        {[p.cinema, ...p.projects].map((proj) => (
          <section key={proj.slug}>
            <strong>{proj.title[l]}</strong>
            {proj.slug === "porsche" && <span> · In Progress</span>}{" "}
            <span> / {proj.tech.join(" · ")}</span>
            <p>
              {proj.summary[l]}{" "}
              {proj.demoUrl && <a href={proj.demoUrl}>Demo</a>}{" "}
              {proj.repoUrl && <a href={proj.repoUrl}>{t("source")}</a>}
            </p>
          </section>
        ))}
        <h2>{t("learning")}</h2>
        <div className="cv-workflow">
          {p.workflow.map((tool) => (
            <div key={tool.name}>
              <strong>{tool.name}</strong>
              <p>{tool.use[l]}</p>
            </div>
          ))}
        </div>
        <div className="cv-end">
          {p.role[l]} &nbsp; · &nbsp; {p.name[l]}
          <span>02 / 02</span>
        </div>
      </article>
    </main>
  );
}
