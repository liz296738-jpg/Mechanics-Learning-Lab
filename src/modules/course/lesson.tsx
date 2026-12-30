"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Lightbulb } from "lucide-react";
import { Back, Empty, LinkLabel } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { Figure } from "@/components/figure";
import { Drawing } from "@/components/drawing";
import { lessonDrawing } from "@/modules/content/diagrams";
import { noteActivity, useDaily } from "@/modules/study/daily-browser";
import { useStudy } from "@/modules/study/provider";
import { completeTopic, visitTopic } from "@/modules/learning";
import { focusSets, focusUrl } from "../content/pilot";
import { LessonPatterns } from "../practice/pattern-library";
import { practiceGroups } from "../content/patterns";
import { extraName } from "../content/practice-labels";
import { Workbook } from "./workbook";
import { ExtraDiagram } from "./extra-diagram";
import { ShaftModel } from "./shaft";
import { ColumnModel } from "./column";

export function Lesson({ id }: { id: string }) {
  const {
    catalog: { topics, chapters },
    learn,
    learning,
    ready,
    start,
    questions,
  } = useStudy();
  const daily = useDaily();
  const index = topics.findIndex((t) => t.id === id);
  const t = topics[index];
  useEffect(() => {
    if (ready && t) {
      learn((s) => visitTopic(s, t.id));
      noteActivity("recent", t.id);
    }
  }, [ready, t, learn]);
  if (!t) return <Empty title="未找到知识点" />;
  const chapter = chapters.find((c) => c.id === t.chapterId)!;
  const { key, extra: ids, total } = practiceGroups(questions, id);
  const sets = focusSets.filter((set) => set.questions.some((q) => q.topicIds.includes(id)));
  const done = learning.completed.includes(id);
  const review = done && !!daily.day && !daily.topics.includes(id);
  const next = topics[index + 1];
  const concept = lessonDrawing(t.page, "concept");
  const example = lessonDrawing(t.page, "example");
  return (
    <div className="reading">
      <Back href={"/course#" + chapter.id}>课程目录　/　{chapter.title}</Back>
      <article className="panel article">
        <div className="actions justify-between">
          <span className="tag">讲义第 {t.page} 页</span>
          <a className="text-link" href="#topic-practice">
            本节练习 · {total} 题 <ArrowRight size={16} />
          </a>
        </div>
        <h1>{t.title}</h1>
        {t.id === "combined-torsion-strength" ? (
          <ShaftModel />
        ) : t.id === "pinned-column-buckling" ? (
          <ColumnModel />
        ) : concept ? (
          <Drawing label="概念图" image={concept} />
        ) : t.figure ? (
          <Drawing label="概念图">
            <Figure kind={t.figure} />
          </Drawing>
        ) : (
          t.page &&
          [23, 59, 63].includes(t.page) && (
            <Drawing label="概念图">
              <ExtraDiagram page={t.page} />
            </Drawing>
          )
        )}
        <Rich>{t.body}</Rich>
        <h2>重要公式</h2>
        <div className="formula">
          <Rich>{t.formula}</Rich>
        </div>
        <h3>适用条件</h3>
        <Rich>{t.condition}</Rich>
        {chapter.label !== "导学" && chapter.label !== "综合" && (
          <Link className="text-link mt-3" href={"/formulas?q=" + encodeURIComponent(chapter.title)}>
            <LinkLabel>复习本章公式</LinkLabel>
          </Link>
        )}
        <h2>例题与解法</h2>
        <Rich>{t.example}</Rich>
        {example && <Drawing label="例题图" image={example} />}
        <ol className="steps">
          {t.steps.map((step, i) => (
            <li key={i}>
              <Rich>{step}</Rich>
            </li>
          ))}
        </ol>
        <div className="notice">
          <strong className="flex gap-2 items-center mb-1">
            <Lightbulb size={17} />
            易错点
          </strong>
          <Rich>{t.mistake}</Rich>
        </div>
        <p className="muted text-sm mt-6">{t.source}</p>
      </article>
      <section id="topic-practice" className="panel article mt-5 scroll-mt-5">
        <h2 className="first-title mb-4!">本节练习 · 共 {total} 题</h2>
        <LessonPatterns key={id} lesson={id} rows={key} />
        <h3>
          {extraName} · {ids.length} 题
        </h3>
        <p className="muted text-sm">围绕本节知识点巩固解题方法，提交后查看详解。</p>
        {sets.map((set) => (
          <Link key={set.id} href={focusUrl(set)} className="text-link mt-3">
            <LinkLabel>
              {set.title} · 专题强化 {set.questions.length} 题
            </LinkLabel>
          </Link>
        ))}
        <div className="actions mt-7">
          <button className="btn" disabled={!ready || !ids.length} onClick={() => start(ids, id)}>
            开始练习（{ids.length} 题）
            <ArrowRight size={17} />
          </button>
          <button
            disabled={(done && !review) || !ready}
            className="btn secondary"
            onClick={() => {
              learn((s) => completeTopic(s, id));
              noteActivity("topics", id);
            }}
          >
            <Check size={17} />
            {review ? "完成今日复习" : done ? "已学完" : "标记学完"}
          </button>
        </div>
        <p className="muted text-xs mt-3">开始拓展练习也会将本知识点标记为已学。</p>
        {t.page && <Workbook page={t.page} />}
      </section>
      {next && (
        <Link className="next-lesson" href={"/topics/" + next.id}>
          下一知识点　{next.title}
          <ChevronRight size={16} />
        </Link>
      )}
    </div>
  );
}
