import { useState } from "react";
import type { Lang, Text, Project } from "@/data/profile";
import type { Proposal } from "@/data/proposals";
import { cases } from "@/data/cases";
import { movieCase } from "./notes";

export function Note({
  items,
  l,
  check,
}: {
  items: Text[];
  l: Lang;
  check: string;
}) {
  return (
    <>
      <h2>{items[0][l]}</h2>
      <p>{items[1][l]}</p>
      <h2>{check}</h2>
      <p>{items[2][l]}</p>
    </>
  );
}
export function CaseStudy({ item, l }: { item: Project; l: Lang }) {
  const vi = l === "vi",
    method = item.slug === "cinema" ? movieCase : cases[item.slug];
  return (
    <>
      <p>{item.summary[l]}</p>
      <p className="studio-tools">{item.tech.join("  ·  ")}</p>
      <h2>{vi ? "Bài toán kỹ thuật" : "Engineering problem"}</h2>
      <p>{method.constraint[l]}</p>
      <h2>{vi ? "Cách triển khai" : "Implementation"}</h2>
      <p>{item.details[l]}</p>
      <h2>{vi ? "Tình huống kiểm thử" : "Test scenario"}</h2>
      <p>{method.check[l]}</p>
    </>
  );
}
export function IdeaNotes({ idea, l }: { idea: Proposal; l: Lang }) {
  const vi = l === "vi";
  return (
    <>
      <p>{idea[l][1]}</p>
      <p className="studio-tools">{idea.stack}</p>
      <h2>{vi ? "Nguyên lý" : "How it works"}</h2>
      <p>{idea.theory[l]}</p>
      <h2>{vi ? "Bản thử đầu tiên" : "First prototype"}</h2>
      <p>{idea[l][2]}</p>
      <h2>{vi ? "Cách đánh giá" : "Evaluation plan"}</h2>
      <p>{idea[l][3]}</p>
    </>
  );
}
export function IdeaExample({ idea, l }: { idea: Proposal; l: Lang }) {
  const vi = l === "vi",
    example = idea.example;
  const [value, update] = useState(example.initial);
  return (
    <>
      <h2>{vi ? "Ví dụ tính toán" : "Worked example"}</h2>
      <p>{example[l][1]}</p>
      <label className="studio-sample">
        {example[l][0]} <strong>{value}</strong>
        <input
          type="range"
          min={example.min}
          max={example.max}
          value={value}
          onChange={(e) => update(e.currentTarget.valueAsNumber)}
        />
        <output>{example.calculate(value, vi)}</output>
      </label>
    </>
  );
}
