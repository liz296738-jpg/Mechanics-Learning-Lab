"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ChevronDown, ChevronUp, GraduationCap, PenLine } from "lucide-react";
import { Back, LinkLabel } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { groupPapers, type ExamPaper, type Occurrence } from "../analysis/model";
import { catalog } from "../content";
import { ExamExplanation, ExamReader, ExamStem } from "./reader";
import type { Preview } from "./schema";
import reader from "./reader.module.css";
import styles from "./paper-sheet.module.css";

function SheetItem({ q, data, practice }: { q: Occurrence; data: Preview; practice: () => void }) {
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <section
      id={"q-" + q.ordinal}
      className={styles.question}
      tabIndex={-1}
      aria-labelledby={"number-" + q.ordinal}
    >
      <div className={styles.number}>
        <h2 id={"number-" + q.ordinal}>
          {q.kind}题 · {q.number}
        </h2>
        <span>{q.points} 分</span>
      </div>
      {q.note && <p className="notice">{q.note}</p>}
      <ExamStem q={q} data={data} />
      {data.options.length > 0 && (
        <div className={styles.options}>
          {data.options.map((option, i) => (
            <Rich key={i}>{option}</Rich>
          ))}
        </div>
      )}
      <div className={styles.controls}>
        <button type="button" className="text-link" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "收起详解" : "查看详解"} <Chevron size={16} aria-hidden="true" />
        </button>
        <button type="button" className="text-link" onClick={practice}>
          <PenLine size={16} aria-hidden="true" /> 练习本题
        </button>
      </div>
      {open && (
        <div className={reader.solution}>
          <ExamExplanation q={q} data={data} />
          <p className="text-sm muted">
            {q.topic} · {q.detail}
          </p>
        </div>
      )}
    </section>
  );
}

export function PaperSheet({ paper, volume }: { paper: ExamPaper; volume: Preview[] }) {
  const [start, setStart] = useState<number | null>(null);
  const rows = groupPapers([paper]).items;
  return (
    <div className="reading" id="paper-top">
      <div className={styles.top}>
        <Back href={"/papers?code=" + paper.code + "&year=y" + paper.year}>历年真题</Back>
        <Link className="text-link" href={"/analysis?paper=" + paper.id}>
          <LinkLabel>查看逐题考点</LinkLabel>
        </Link>
      </div>
      <article className={"panel " + styles.sheet}>
        <header className={styles.masthead}>
          <div>
            <GraduationCap size={19} aria-hidden="true" /> {catalog.school.name} · 硕士研究生入学考试
          </div>
          <h1>
            {paper.year} 年 · {paper.code} {paper.title}
          </h1>
          <p>
            共 {paper.total} 道题 <span>·</span> 满分 {paper.score} 分 <span>·</span> LaTeX 排印版
          </p>
          {(paper.inferred || paper.code !== catalog.subject.code) && (
            <p className="notice">{paper.note}</p>
          )}
        </header>
        <div className={styles.toolbar}>
          <select
            aria-label="跳转题号"
            value=""
            onChange={(e) => {
              const section = document.getElementById(e.target.value);
              section?.focus({ preventScroll: true });
              section?.scrollIntoView({ block: "start" });
            }}
          >
            <option value="" disabled>
              跳转题号
            </option>
            {rows.map((q) => (
              <option key={q.ordinal} value={"q-" + q.ordinal}>
                {q.kind}题 · {q.number}（{q.points} 分）
              </option>
            ))}
          </select>
          <button className="btn" onClick={() => setStart(0)}>
            <PenLine size={16} aria-hidden="true" />
            开始自练
          </button>
        </div>
        {rows.map((q, i) => (
          <SheetItem key={q.ordinal} q={q} data={volume[i]} practice={() => setStart(i)} />
        ))}
        <footer className={styles.footer}>
          <p>{paper.source}</p>
          <a className="text-link" href="#paper-top">
            <ArrowUp size={16} aria-hidden="true" />
            回到卷首
          </a>
        </footer>
      </article>
      {start !== null && (
        <ExamReader rows={rows} volume={volume} start={start} close={() => setStart(null)} />
      )}
    </div>
  );
}
