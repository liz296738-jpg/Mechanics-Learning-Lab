"use client";

import { reviewHref } from "@/modules/practice/review-link";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, ListChecks, ShieldCheck, Undo2 } from "lucide-react";
import { Back, Empty, Loading, PageHeading, Select } from "@/components/ui";
import { OriginalAnswer } from "@/components/original-answer";
import { useOriginal } from "@/components/use-original";
import { Rich } from "@/components/markdown";
import { useStudy } from "@/modules/study/provider";
import { questionTypeLabels, type Question } from "@/modules/content";
import { SolutionDiagram } from "@/components/drawing";
import { QuestionBody } from "@/modules/practice/answers";
import { questionDrawing } from "@/modules/content/diagrams";
import { fromAttempt, looksSensitive, previewPayload } from "./preview";
import { MarkingExample } from "./example";
import styles from "./grading.module.css";

export function Grading() {
  const id = useSearchParams().get("attempt");
  const { ready, learning, questions, imports, catalog } = useStudy();
  const [selection, setSelection] = useState<string>();
  if (!ready) return <Loading />;

  const record =
    id === null
      ? null
      : fromAttempt(
          id,
          learning.attempts,
          questions,
          imports.filter((row) => row.status === "withdrawn").map((row) => row.question.id),
        );
  if (record && "error" in record)
    return (
      <Empty
        title={record.error}
        text="请在原浏览器查看学习记录，或重新选择一道可用题目。"
        href="/grading"
        action="重新选题"
      />
    );

  const defaultId = questions.find((q) => q.type === "calculation")?.id ?? questions[0]?.id ?? "";
  const choice = selection ?? defaultId;
  const question = record ? record.question : questions.find((q) => q.id === choice);

  return (
    <div className={styles.page}>
      {record && id && <Back href={reviewHref(id)}>返回本题解析</Back>}
      <PageHeading title="作答自评" subtitle="写下解题过程，逐项核对思路和结果。">
        <span className="tag gap-1.5">
          <ShieldCheck size={15} />
          作答仅在当前页面处理
        </span>
      </PageHeading>
      <div className={styles.layout}>
        <section className={"panel " + styles.card}>
          {record ? (
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2>本次作答</h2>
              <span className="tag">来自学习记录</span>
            </div>
          ) : (
            <Select
              label="选择题目"
              value={question?.id ?? ""}
              onChange={setSelection}
              options={Object.fromEntries([
                ["", "自行输入题干"],
                ...questions.map((q, i) => [
                  q.id,
                  `${i + 1}. ${questionTypeLabels[q.type]} · ${catalog.topics.find((t) => t.id === q.topicIds[0])?.title ?? q.id}`,
                ]),
              ])}
            />
          )}
          <Editor
            key={record ? "record-" + id : "choice-" + question?.id}
            question={question}
            saved={record?.answer}
          />
        </section>
        <aside className="grid gap-5 content-start min-w-0">
          <Checklist key={record ? id : choice} />
          <section className={"panel " + styles.card}>
            <MarkingExample />
          </section>
        </aside>
      </div>
    </div>
  );
}

const checks = [
  ["题意与已知条件", "明确研究对象，标出已知量和待求量。"],
  ["力学模型与方向", "核对约束、荷载、坐标和正负号。"],
  ["公式与适用条件", "检查方程与边界条件，确认公式适用。"],
  ["计算与结论", "复算关键数值，核对单位、方向和量级。"],
];

function Checklist() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <section className={"panel " + styles.card}>
      <h2 className="flex items-center gap-2">
        <ListChecks size={19} className="accent" />
        解题检查表
        <span className="tag ml-auto" aria-live="polite">
          已核对 {done.length} / {checks.length}
        </span>
      </h2>
      {checks.map(([label, note]) => (
        <label className={styles.check} key={label}>
          <input
            type="checkbox"
            checked={done.includes(label)}
            onChange={() =>
              setDone((list) =>
                list.includes(label) ? list.filter((item) => item !== label) : [...list, label],
              )
            }
          />
          <span>
            <strong>{label}</strong>
            <small>{note}</small>
          </span>
        </label>
      ))}
      <button className="text-link" disabled={!done.length} onClick={() => setDone([])}>
        重新核对
      </button>
    </section>
  );
}

function Editor({ question, saved }: { question?: Question; saved?: string }) {
  const original = useOriginal(question?.id);
  const [stem, setStem] = useState("");
  const [answer, setAnswer] = useState(saved && !looksSensitive(saved) ? saved : "");
  const [checking, setChecking] = useState(false);
  const [warning, setWarning] = useState(Boolean(saved && looksSensitive(saved)));
  function change(field: "answer" | "stem", value: string) {
    const blocked = looksSensitive(value);
    setWarning(blocked);
    if (field === "stem") setStem(blocked ? "" : value);
    else setAnswer(blocked ? "" : value);
  }

  const draft = previewPayload(question ?? { stem, options: [] }, answer);
  const sensitive = question && [question.stem, ...question.options].some(looksSensitive);
  if (sensitive) return <p className="notice mt-4">题面可能含有密钥，请检查原题。</p>;

  if (checking && draft)
    return (
      <div className="mt-5" aria-live="polite">
        <h2>核对解题过程</h2>
        <p className="muted text-sm mt-2 mb-4">
          按检查表逐项核对，有遗漏时可返回修改。本页自评不计入练习成绩。
        </p>
        <div className={styles.inset}>
          <h3>题面</h3>
          {question ? <QuestionBody question={question} /> : <p>{draft.stem}</p>}
          {draft.options.map((opt) => (
            <Rich key={opt}>{opt}</Rich>
          ))}
          <h3 className="mt-4">我的作答</h3>
          <p>{draft.solution}</p>
        </div>
        {question &&
          (original ? original.figures.length > 0 : question.figure || questionDrawing(question)) && (
            <p className="notice mt-3">请对照原图检查受力方向、支座条件和尺寸信息。</p>
          )}
        <div className="actions mt-5">
          <button className="btn secondary" onClick={() => setChecking(false)}>
            <Undo2 size={16} />
            返回编辑
          </button>
        </div>
        {question && <Reference question={question} />}
      </div>
    );

  return (
    <div className="grid gap-4 mt-5 min-w-0">
      {question ? (
        <div className="min-w-0">
          <QuestionBody question={question} />
          {question.options.map((opt, i) => (
            <div className="flex gap-2 mt-2" key={i}>
              <strong className="accent mt-1">{String.fromCharCode(65 + i)}.</strong>
              <Rich>{opt}</Rich>
            </div>
          ))}
        </div>
      ) : (
        <label className="field">
          题干
          <textarea
            rows={4}
            autoComplete="off"
            spellCheck={false}
            maxLength={4000}
            value={stem}
            placeholder="输入题意、已知条件和要求，必要时补充图示说明。"
            onChange={(e) => change("stem", e.target.value)}
          />
        </label>
      )}
      <label className="field">
        我的作答
        <textarea
          rows={6}
          autoComplete="off"
          spellCheck={false}
          maxLength={10000}
          value={answer}
          placeholder={
            saved === ""
              ? "上次在纸上作答，请在这里补充解题过程。"
              : "写下受力分析、所用公式、计算步骤和带单位的结果。"
          }
          onChange={(e) => change("answer", e.target.value)}
        />
      </label>
      <p className="muted text-sm">
        请勿填写姓名、学号、密钥或未授权内容。临时输入不会保存，也不会改动原作答。
      </p>
      {warning && (
        <p className="notice" role="alert">
          检测到疑似密钥，已拦截。请仅输入题目和解题过程。
        </p>
      )}
      <button className="btn" disabled={!draft || warning} onClick={() => setChecking(true)}>
        <Eye size={18} />
        开始自评
      </button>
      {question && <Reference question={question} />}
    </div>
  );
}

function Reference({ question }: { question: Question }) {
  const original = useOriginal(question.id);
  return (
    <details className={styles.reference}>
      <summary>查看参考解析</summary>
      {original ? (
        <OriginalAnswer original={original} />
      ) : (
        <>
          <strong>参考答案</strong>
          <Rich>{question.answer.join("、")}</Rich>
          <SolutionDiagram id={question.id} />
          <Rich>{question.explanation}</Rich>
        </>
      )}
      <p className="muted text-xs mt-3">{question.source} · 仅供对照</p>
    </details>
  );
}
