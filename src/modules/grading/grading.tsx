"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, LockKeyhole, ShieldCheck, Undo2 } from "lucide-react";
import { Back, Empty, Loading, PageHeading, Select } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { useStudy } from "@/modules/study/provider";
import { questionTypeLabels, type Question } from "@/modules/content";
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
      {record && <Back href={"/review/" + id}>返回本题解析</Back>}
      <PageHeading title="AI 模拟老师批改" subtitle="整理作答过程，核对提交内容，查看逐步评分样例。">
        <span className="tag gap-1.5">
          <ShieldCheck size={15} />
          本机预览 · 无调用费用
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
          <section className={"panel " + styles.card}>
            <h2 className="flex items-center gap-2">
              <LockKeyhole size={18} className="accent" />
              服务设置
            </h2>
            <div className="flex justify-between items-center mt-5 mb-4">
              <strong>DeepSeek</strong>
              <span className="tag">默认服务 · 未接入</span>
            </div>
            <label className="field">
              个人 API 密钥
              <input disabled autoComplete="off" value="" readOnly placeholder="预览阶段禁止输入密钥" />
            </label>
            <p className="muted text-sm mt-3">
              未来由学生自备 API 密钥，费用由学生个人账户承担。平台不提供共享密钥，不代付调用费用。
            </p>
          </section>
          <section className={"panel " + styles.card}>
            <MarkingExample />
          </section>
        </aside>
      </div>
    </div>
  );
}

function Editor({ question, saved }: { question?: Question; saved?: string }) {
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
  if (sensitive) return <p className="notice mt-4">题面可能含有密钥，无法预览。请先检查原题。</p>;

  if (checking && draft)
    return (
      <div className="mt-5" aria-live="polite">
        <h2>核对拟发送内容</h2>
        <p className="muted text-sm mt-2 mb-4">
          以下文字仅在本机显示。未来只拟发送题面、选项和本次作答，不含图像、参考解答、用户信息或其他学习记录。
        </p>
        <div className={styles.inset}>
          <h3>题面</h3>
          <p>{[draft.stem, ...draft.options].join("\n")}</p>
          <h3 className="mt-4">我的作答</h3>
          <p>{draft.solution}</p>
        </div>
        {question && (question.figure || questionDrawing(question)) && (
          <p className="notice mt-3">示意图不会随文字发送。请在解题过程中补充必要的受力和尺寸信息。</p>
        )}
        <div className="actions mt-5">
          <button className="btn secondary" onClick={() => setChecking(false)}>
            <Undo2 size={16} />
            返回编辑
          </button>
          <button className="btn" disabled>
            提交批改（未开放）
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
        预览提交内容
      </button>
      {question && <Reference question={question} />}
    </div>
  );
}

function Reference({ question }: { question: Question }) {
  return (
    <details className={styles.reference}>
      <summary>核对本地参考解析</summary>
      <strong>参考答案</strong>
      <Rich>{question.answer.join("、")}</Rich>
      <Rich>{question.explanation}</Rich>
      <p className="muted text-xs mt-3">{question.source} · 仅供对照</p>
    </details>
  );
}
