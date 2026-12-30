"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, ChevronDown, ArrowRight, Layers3, ChartNoAxesCombined } from "lucide-react";
import { useStudy } from "../study/provider";
import { Select, PageHeading, Progress } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { QuestionBody } from "./answers";
import { difficultyLabels } from "../content";
import { filterQuestions, type PracticeFilter } from "../learning";
import { patternName } from "../content/practice-labels";
import { patterns, lessonPatterns, type Pattern } from "../content/patterns";
import styles from "./patterns.module.css";

const areas = Array.from(new Set(patterns.map((r) => r.area))).sort((a, b) =>
  a.localeCompare(b, "zh-CN"),
);
const kinds = ["选择", "判断", "填空", "作图", "计算", "证明"];
const groups = Array.from(new Set(patterns.map((r) => r.group))).sort((a, b) => a - b);
const options = (list: string[]) => Object.fromEntries(list.map((x) => [x, x]));
const num = (n: number) => String(n).padStart(2, "0");

function List({ rows, lesson, inline = false }: { rows: Pattern[]; lesson?: string; inline?: boolean }) {
  const { learning, start, ready } = useStudy();
  const [limit, setLimit] = useState(inline ? 3 : 12);
  const seen = new Set(learning.attempts.map((row) => row.questionId));
  const done = rows.filter((row) => seen.has(row.id)).length;
  if (!rows.length)
    return (
      <p className="muted mt-5" role="status">
        没有匹配的练习，请调整筛选条件。
      </p>
    );
  return (
    <>
      <div className={styles.head}>
        <div>
          <h3>
            {inline ? patternName : "当前练习"} · {rows.length} 题
          </h3>
          <div className={styles.progress}>
            <Progress value={(100 * done) / rows.length} label="已答比例" />
            <span>
              已答 {done} / {rows.length}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="btn"
          disabled={!ready}
          onClick={() =>
            start(
              rows.map((r) => r.id),
              lesson,
            )
          }
        >
          {inline ? "开始" + patternName : "开始练习"}（{rows.length} 题）
          <ArrowRight size={16} />
        </button>
      </div>
      <ol className={styles.list}>
        {rows.slice(0, limit).map(({ id, question: q, kind, title, group }) => (
          <li key={id}>
            <button
              type="button"
              data-pattern={id}
              disabled={!ready}
              onClick={() => start([id], lesson)}
            >
              <span className={styles.badge}>{kind}</span>
              <span className={styles.text}>
                <strong>{title}</strong>
                <small>
                  第 {num(group)} 组 · {id.slice(-3)}　{difficultyLabels[q.difficulty]}
                  {learning.mistakes[id] && !learning.mistakes[id].mastered
                    ? " · 待复习"
                    : seen.has(id)
                      ? " · 已答"
                      : ""}
                </small>
              </span>
              <ChevronRight size={18} />
            </button>
            <details>
              <summary>查看题目</summary>
              <QuestionBody question={q} />
              {q.options.map((option, i) => (
                <div className={styles.option} key={option}>
                  <b>{"ABCDEFGH"[i]}</b>
                  <Rich>{option}</Rich>
                </div>
              ))}
            </details>
          </li>
        ))}
      </ol>
      {limit < rows.length && (
        <button
          type="button"
          className={styles.expand}
          onClick={() => setLimit(inline ? rows.length : limit + 24)}
        >
          {inline ? "展开全部" : "更多题目"} · 还有 {rows.length - limit} 题 <ChevronDown size={16} />
        </button>
      )}
    </>
  );
}
export function LessonPatterns({ lesson, rows }: { lesson: string; rows: Pattern[] }) {
  if (!rows.length) return null;
  return (
    <section className={styles.related} aria-label={patternName}>
      <List rows={rows} lesson={lesson} inline />
      <Link className="text-link" href={"/papers?lesson=" + encodeURIComponent(lesson)}>
        筛选本节{patternName} <ChevronRight size={16} />
      </Link>
    </section>
  );
}
export function PatternLibrary({ embedded = false }: { embedded?: boolean }) {
  const params = useSearchParams();
  const { learning, catalog, run } = useStudy();
  const [group, groupSet] = useState("");
  const [area, areaSet] = useState(areas.find((v) => v === params.get("area")) ?? "");
  const [kind, kindSet] = useState(kinds.find((v) => v === params.get("kind")) ?? "");
  const [status, statusSet] = useState("");
  const topics = catalog.topics.filter((t) => lessonPatterns(t.id).length > 0);
  const [lesson, lessonSet] = useState(topics.find((t) => t.id === params.get("lesson"))?.id ?? "");
  const pool = lesson ? lessonPatterns(lesson) : patterns;
  const active = new Set(
    filterQuestions(
      pool.map((r) => r.question),
      learning,
      { status: (status || undefined) as PracticeFilter["status"] },
    ).map((q) => q.id),
  );
  const rows = pool.filter(
    (r) =>
      (!group || group === "g" + r.group) &&
      (!area || r.area === area) &&
      (!kind || r.kind === kind) &&
      active.has(r.id),
  );
  function clear() {
    groupSet("");
    areaSet("");
    kindSet("");
    lessonSet("");
    statusSet("");
  }
  const selected = [group, area, kind, lesson, status].join("|");
  return (
    <div className={styles.library}>
      {!embedded && (
        <PageHeading title={patternName} subtitle="围绕历年考点编写的原创练习，可按知识点或练习组选题。">
          <Link className="text-link" href="/analysis">
            <ChartNoAxesCombined size={18} />
            考情分析
          </Link>
        </PageHeading>
      )}
      {!embedded &&
        run &&
        run.ids.some((id) => id.startsWith("type-")) &&
        run.submitted.length < run.ids.length && (
          <Link className="resume" href={"/practice?run=" + run.id}>
            继续上次练习 · 已答 {run.submitted.length} / {run.ids.length} 题 <ArrowRight size={17} />
          </Link>
        )}
      <section className={"panel " + styles.sheet}>
        <div className={styles.banner}>
          <Layers3 size={25} />
          <div>
            <h2>按考点练习</h2>
            <p>
              {patterns.length} 道原创训练题 · {areas.length} 个考点 · {groups.length} 组
            </p>
          </div>
          <button type="button" className="text-link" onClick={clear}>
            重置筛选
          </button>
        </div>
        <div className={styles.filters}>
          <Select
            label="练习组"
            value={group}
            onChange={groupSet}
            options={{
              "": "全部练习组",
              ...Object.fromEntries(groups.map((g) => ["g" + g, "综合练习 " + num(g)])),
            }}
          />
          <Select
            label="主考点"
            value={area}
            onChange={areaSet}
            options={{ "": "全部考点", ...options(areas) }}
          />
          <Select
            label="题型"
            value={kind}
            onChange={kindSet}
            options={{ "": "全部题型", ...options(kinds) }}
          />
          <Select
            label="知识点"
            value={lesson}
            onChange={lessonSet}
            options={{ "": "全部知识点", ...Object.fromEntries(topics.map((t) => [t.id, t.title])) }}
          />
          <Select
            label="练习状态"
            value={status}
            onChange={statusSet}
            options={{
              "": "全部状态",
              unanswered: "未作答",
              answered: "已作答",
              wrong: "待复习错题",
              mastered: "已掌握错题",
              favorite: "已收藏",
            }}
          />
        </div>
        <List key={selected} rows={rows} lesson={lesson || undefined} />
      </section>
    </div>
  );
}
