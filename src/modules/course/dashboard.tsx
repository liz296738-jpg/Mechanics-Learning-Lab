"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheckBig,
  ChartNoAxesCombined,
  Layers3,
  ClipboardPenLine,
  Crosshair,
  FilePenLine,
  GraduationCap,
  List,
  NotebookTabs,
  RefreshCw,
  Shapes,
  SquarePen,
  type LucideIcon,
} from "lucide-react";
import { useStudy } from "@/modules/study/provider";
import { stats } from "@/modules/learning";
import { ChapterIcon } from "./chapter-icon";
import { Progress } from "@/components/ui";
import { AnswerForm } from "@/modules/practice/answers";
import { RecallLink } from "../exams/recall";
import { recallOf } from "../content/recall2027";
import { questionTypeLabels } from "@/modules/content";

function Metric({
  icon: Icon,
  tone,
  label,
  value,
  unit,
  href,
}: {
  icon: LucideIcon;
  tone: string;
  label: string;
  value: string | number;
  unit: string;
  href: string;
}) {
  return (
    <Link className="metric" href={href}>
      <span className={"tile " + tone}>
        <Icon size={23} />
      </span>
      <div>
        <span className="metric-label">{label}</span>
        <p>
          {value}
          <small>{unit}</small>
        </p>
      </div>
    </Link>
  );
}

function QuickQuestion() {
  const { catalog } = useStudy();
  const [index, setIndex] = useState(0);
  const choices = catalog.questions.filter((q) => q.options.length && !q.figure && !recallOf(q.id));
  const q = choices[index];
  return (
    <section className="panel quick">
      <div className="panel-heading">
        <h2>
          <SquarePen />
          随堂一练
        </h2>
        <button className="text-link" onClick={() => setIndex((index + 1) % choices.length)}>
          <RefreshCw size={15} />
          换一题
        </button>
      </div>
      <div className="flex gap-2 items-center mb-3 text-xs">
        <span className="tag">{questionTypeLabels[q.type]}</span>
        <span className="muted">
          {catalog.topics.find((t) => t.id === q.topicIds[0])?.title} · 原创练习
        </span>
      </div>
      <AnswerForm question={q} key={q.id} small />
    </section>
  );
}

export function Dashboard({ artwork }: { artwork: ReactNode }) {
  const {
    catalog: { school, subject, course, topics, chapters },
    learning,
    questions,
  } = useStudy();
  const { total, accuracy, pending } = stats(learning);
  const done = topics.filter((t) => learning.completed.includes(t.id)).length;
  const recent = topics.find((t) => t.id === learning.lastTopicId);
  const next =
    recent && !learning.completed.includes(recent.id)
      ? recent
      : topics.find((t) => !learning.completed.includes(t.id)) || recent || topics[0];
  const section = chapters.find((c) => c.id === next.chapterId)!;
  return (
    <div className="home">
      <section className="hero">
        {artwork}
        <div className="hero-copy">
          <div className="hero-meta">
            <GraduationCap size={19} />
            {school.name}
            <i />
            考研专业课
          </div>
          <h1>
            {subject.code} {course.name}
          </h1>
          <p>
            <span>
              {done === topics.length ? "温习" : recent ? "接着学" : "开始学习"} · {section.title}
            </span>
            <ChevronRight size={14} />
            <span>{next.title}</span>
          </p>
          <div className="flex gap-3 hero-actions">
            <Link className="btn" href={"/topics/" + next.id}>
              {recent ? "继续学习" : "开始学习"}
              <ArrowRight size={18} />
            </Link>
            <Link className="btn secondary" href="/course">
              <List size={18} />
              课程目录
            </Link>
          </div>
        </div>
      </section>
      <nav className="study-tools" aria-label="备考工具">
        <Link href="/analysis">
          <ChartNoAxesCombined />
          <span>
            考情分析<small>历年题型与高频考点</small>
          </span>
          <ChevronRight />
        </Link>
        <Link href="/formulas">
          <Layers3 />
          <span>
            公式背诵<small>按章翻卡与速查</small>
          </span>
          <ChevronRight />
        </Link>
        <Link href="/grading">
          <ClipboardPenLine />
          <span>
            作答自评<small>对照解析检查步骤</small>
          </span>
          <ChevronRight />
        </Link>
      </nav>
      <RecallLink compact />
      <section className="panel metrics" aria-label="学习概览">
        <Metric
          icon={BookOpen}
          tone="green"
          label="已学知识点"
          value={done}
          unit={"/ " + topics.length}
          href="/course"
        />
        <Metric
          icon={FilePenLine}
          tone="blue"
          label="累计答题"
          value={total}
          unit="次"
          href="/records"
        />
        <Metric
          icon={Crosshair}
          tone="amber"
          label="客观题正确率"
          value={accuracy ?? "—"}
          unit="%"
          href="/records"
        />
        <Metric
          icon={NotebookTabs}
          tone="coral"
          label="待复习错题"
          value={pending}
          unit="道"
          href="/mistakes"
        />
      </section>
      <div className="home-columns">
        <section className="panel chapter-list">
          <div className="panel-heading">
            <h2>
              <Shapes />
              课程章节
            </h2>
            <Link className="text-link" href="/course">
              全部章节
              <ChevronRight size={16} />
            </Link>
          </div>
          {chapters.slice(0, 6).map((c) => {
            const lessons = topics.filter((t) => t.chapterId === c.id);
            const n = lessons.filter((t) => learning.completed.includes(t.id)).length;
            const count = questions.filter((q) => lessons.some((t) => q.topicIds.includes(t.id))).length;
            return (
              <Link className="chapter-preview" key={c.id} href={"/course#" + c.id}>
                <ChapterIcon id={c.id} />
                <div className="chapter-text">
                  <h3>
                    <span>{c.label}</span>
                    {c.title}
                  </h3>
                  <p>
                    {lessons.length} 个知识点<span>·</span>
                    {count} 道练习
                  </p>
                </div>
                <div className="chapter-progress">
                  <span>
                    {n === lessons.length ? (
                      <>
                        <Check size={14} /> 已学完
                      </>
                    ) : (
                      n + "/" + lessons.length
                    )}
                  </span>
                  <Progress value={(n * 100) / lessons.length} label={c.title} />
                </div>
                <ChevronRight className="muted" size={17} />
              </Link>
            );
          })}
        </section>
        <QuickQuestion />
      </div>
      <div className="study-foot">
        <CircleCheckBig size={14} />
        学习记录保存在当前浏览器，请在此设备上继续学习。
      </div>
    </div>
  );
}
