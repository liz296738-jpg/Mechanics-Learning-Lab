"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheckBig,
  Bookmark,
  ListChecks,
  CalendarCheck2,
  History,
  Circle,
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
import { patterns, patternFor } from "../content/patterns";
import { patternName } from "../content/practice-labels";
import { useDaily } from "../study/daily-browser";
import { targets } from "../study/daily";
import { studyPlan } from "./home-plan";
import { useRouter } from "next/navigation";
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

type Plan = ReturnType<typeof studyPlan>;

function QuickQuestion({ plan }: { plan: Plan }) {
  const [index, setIndex] = useState(0);
  const { row, rank } = plan.quick[index % plan.quick.length];
  const q = row.question;
  const reason =
    rank === 0 ? "本节巩固" : rank === 1 ? "错题重练" : rank === 2 ? "必做题 · 未作答" : "温习";
  return (
    <section className="panel quick">
      <div className="panel-heading">
        <h2>
          <SquarePen />
          每日一练
        </h2>
        <button className="text-link" onClick={() => setIndex((i) => i + 1)}>
          <RefreshCw size={15} />
          换一题
        </button>
      </div>
      <div className="flex gap-2 items-center mb-3 text-xs">
        <span className="tag">{questionTypeLabels[q.type]}</span>
        <span className="muted">
          {row.area} · {reason}
        </span>
      </div>
      <AnswerForm question={q} key={q.id} small />
    </section>
  );
}

function Tasks({ plan, daily }: { plan: Plan; daily: ReturnType<typeof useDaily> }) {
  const { start, run, ready } = useStudy();
  const router = useRouter();
  const [choose, setChoose] = useState(false);
  const pending = run && run.submitted.length < run.ids.length ? run : null;
  const resume = pending && pending.ids.slice(pending.submitted.length).every((id) => !!patternFor(id));
  function practice() {
    if (!plan.batch.length) return router.push("/papers/");
    if (pending) {
      if (resume) return router.push("/practice?run=" + pending.id);
      return setChoose(true);
    }
    start(plan.batch);
  }
  const items = [
    {
      title: "学习知识点",
      count: daily.topics.length,
      goal: targets.topics,
      unit: "个",
      action: () => router.push("/topics/" + plan.toLearn.id),
    },
    { title: "完成必做题", count: plan.today, goal: targets.questions, unit: "道", action: practice },
    {
      title: "复习公式卡",
      count: daily.cards.length,
      goal: targets.cards,
      unit: "张",
      action: () => router.push("/formulas"),
    },
  ];
  const completed = items.filter((item) => item.count >= item.goal).length;
  const next = items.find((item) => item.count < item.goal);
  const started = items.some((item) => item.count > 0);
  const fraction =
    items.reduce((sum, item) => sum + Math.min(1, item.count / item.goal), 0) / items.length;
  return (
    <section className="panel tasks" aria-label="今日学习任务">
      <div className="panel-heading">
        <h2>
          <CalendarCheck2 />
          今日学习任务
        </h2>
        <span className="task-total" role="status">
          已完成 {completed} / {items.length} 项
        </span>
      </div>
      <Progress value={fraction * 100} label="今日学习进度" />
      <div className="task-items">
        {items.map(({ title, count, goal, unit, action }) => {
          const finished = count >= goal;
          return (
            <button key={title} className="task-line" disabled={!ready} onClick={action}>
              {finished ? <CircleCheckBig size={18} className="accent" /> : <Circle size={17} />}
              <span>{title}</span>
              <small>
                <b>{Math.min(count, goal)}</b> / {goal} {unit}
              </small>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </div>
      {choose && pending && !resume && plan.batch.length ? (
        <div className="grid gap-2" role="status">
          <p className="muted text-sm">还有练习没做完。开始新一组会替换原练习，已提交的记录会保留。</p>
          <div className="flex flex-wrap gap-2">
            <Link className="btn secondary" href={"/practice?run=" + pending.id}>
              继续上次练习
            </Link>
            <button className="btn" onClick={() => start(plan.batch)}>
              开始必做题
            </button>
            <button className="text-link" onClick={() => setChoose(false)}>
              取消
            </button>
          </div>
        </div>
      ) : next ? (
        <button className="btn task-action" disabled={!ready} onClick={next.action}>
          {started ? "继续今日任务" : "开始今日任务"}
          <ArrowRight size={16} />
        </button>
      ) : (
        <div className="tasks-done">
          <Check size={17} />
          今日任务已完成
        </div>
      )}
      {daily.temporary && <small role="alert">浏览器存储不可用，今日进度仅在本次访问中保留。</small>}
    </section>
  );
}

export function Dashboard({ artwork }: { artwork: ReactNode }) {
  const {
    catalog: { school, subject, course, topics, chapters },
    learning,
    questions,
  } = useStudy();
  const daily = useDaily();
  const plan = useMemo(() => studyPlan(learning, daily), [learning, daily]);
  const { accuracy, pending } = stats(learning);
  const done = topics.filter((t) => learning.completed.includes(t.id)).length;
  const hero = plan.last ?? plan.next;
  const section = chapters.find((c) => c.id === hero.chapterId)!;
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
              {plan.last ? "上次学习" : section.label} · {section.title}
            </span>
            <ChevronRight size={14} />
            <span>{hero.title}</span>
          </p>
          <div className="flex gap-3 hero-actions">
            <Link className="btn" href={"/topics/" + hero.id}>
              {plan.last ? "继续学习" : "开始学习"}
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
        <Link href="/papers">
          <ListChecks />
          <span>
            {patternName}
            <small>按考点逐题练习</small>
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
        <Link href="/favorites">
          <Bookmark />
          <span>
            我的收藏<small>重温已收藏的题目</small>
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
          label="必做题进度"
          value={plan.answered}
          unit={"/ " + patterns.length}
          href="/papers"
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
        <div className="home-plan">
          <Tasks plan={plan} daily={daily} />
          <section className="panel chapter-list">
            <div className="panel-heading">
              <h2>
                {plan.last ? <History /> : <Shapes />}
                {plan.last ? "最近学习" : "学习路线"}
              </h2>
              <Link className="text-link" href="/course">
                全部章节
                <ChevronRight size={16} />
              </Link>
            </div>
            {plan.preview.map(({ chapter: c, label, href }) => {
              const lessons = topics.filter((t) => t.chapterId === c.id);
              const n = lessons.filter((t) => learning.completed.includes(t.id)).length;
              const count = questions.filter((q) =>
                lessons.some((t) => q.topicIds.includes(t.id)),
              ).length;
              return (
                <Link className="chapter-preview" key={c.id} href={href}>
                  <ChapterIcon id={c.id} />
                  <div className="chapter-text">
                    <h3>
                      <span>{c.label}</span>
                      {c.title}
                    </h3>
                    <p>
                      {plan.last ? label : lessons.length + " 个知识点"}
                      <span>·</span>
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
        </div>
        <QuickQuestion plan={plan} />
      </div>
      <div className="study-foot">
        <CircleCheckBig size={14} />
        学习记录保存在当前浏览器，请在此设备上继续学习。
      </div>
    </div>
  );
}
