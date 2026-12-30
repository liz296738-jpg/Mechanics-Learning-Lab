"use client";

import { retired } from "../content/retired";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookMarked, Check, RefreshCcw, X } from "lucide-react";
import { Back, Empty, LinkLabel, Loading } from "@/components/ui";
import { Drawing } from "@/components/drawing";
import { solutionDrawing } from "../content/diagrams";
import { patternFor, patternUrl, questionAtVersion } from "../content/patterns";
import { OriginalAnswer } from "@/components/original-answer";
import { useOriginal } from "@/components/use-original";
import { Rich } from "@/components/markdown";
import { useStudy } from "@/modules/study/provider";
import { addMistake, isObjective, rate } from "@/modules/learning";
import { QuestionBody, QuestionHeading } from "./answers";
import { focusFor, focusRun, focusUrl } from "../content/pilot";

export function ReviewById() {
  const ids = useSearchParams().getAll("id");
  return <Review id={ids.length === 1 ? ids[0] : ""} />;
}

function Review({ id }: { id: string }) {
  const { learning, questions, catalog, imports, run, learn, ready, start } = useStudy();
  const a = learning.attempts.find((row) => row.id === id);
  const original = useOriginal(a?.questionId);
  if (!ready) return <Loading />;
  const active = questions.find((item) => item.id === a?.questionId);
  const current =
    active ??
    retired.get(a?.questionId ?? "") ??
    imports.find((i) => i.question.id === a?.questionId)?.question;
  const q = a && questionAtVersion(current, a.questionVersion);
  if (!a || !q)
    return (
      <Empty
        title="找不到这次作答或对应版本"
        text="请在原先作答的浏览器里查看记录。"
        href="/records"
        action="学习记录"
      />
    );
  const result = a.correct ?? a.selfRated;
  const entry = learning.mistakes[q.id];
  const inRun = run && run.submitted.at(-1) === id;
  const next = inRun && run.submitted.length < run.ids.length;
  const objective = isObjective(q);
  const pattern = patternFor(q.id);
  const solution = solutionDrawing(q.id);
  const focus = focusFor(q.id);
  const group = inRun && focusRun(run.ids);
  return (
    <div className="reading">
      <Back href="/records">学习记录</Back>
      <section className="panel article">
        <QuestionHeading question={q} />
        {active && q.version !== active.version && (
          <p className="muted mb-3 text-sm">这里保留了作答时的选项。重新练习时会使用更新后的选项。</p>
        )}
        <QuestionBody question={q} />
        {objective && (
          <div className="review-options">
            {q.options.map((option, i) => {
              const letter = String.fromCharCode(65 + i);
              return (
                <div
                  key={letter}
                  className={
                    q.answer.includes(letter) ? "right" : a.answer.includes(letter) ? "wrong" : ""
                  }
                >
                  <b>{letter}</b>
                  <Rich>{option}</Rich>
                  {q.answer.includes(letter) ? (
                    <Check size={18} />
                  ) : (
                    a.answer.includes(letter) && <X size={18} />
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div className="rule" />
        <div className="flex items-center flex-wrap gap-3">
          <h2 className="first-title">答案解析</h2>
          <span className={"tag" + (result === false ? " bad" : "")}>
            {objective
              ? result
                ? "回答正确"
                : "回答错误"
              : result === null
                ? "待自评"
                : result
                  ? "自评正确"
                  : "自评错误"}
          </span>
          {entry && <small className="muted">{entry.mastered ? "已掌握" : "已加入错题本"}</small>}
        </div>
        <div className="solution">
          <div>
            <strong>我的答案</strong>
            <p className="whitespace-pre-wrap">{a.answer.join("、") || "纸上作答"}</p>
          </div>
          {(!original || objective) && (
            <div>
              <strong>{original ? "正确选项" : "参考答案"}</strong>
              <Rich>{q.answer.join("、")}</Rich>
            </div>
          )}
        </div>
        {original ? (
          <OriginalAnswer original={original} />
        ) : (
          <>
            {solution && <Drawing label="解答图" image={solution} />}
            <Rich>{q.explanation}</Rich>
          </>
        )}
        {!objective && result === null && (
          <div className="actions mt-4">
            <button className="btn secondary" onClick={() => learn((s) => rate(s, id, true))}>
              <Check size={16} />
              自评正确
            </button>
            <button className="btn secondary" onClick={() => learn((s) => rate(s, id, false))}>
              <X size={16} />
              自评错误
            </button>
          </div>
        )}
        <div className="flex items-center flex-wrap gap-3 mt-5">
          {pattern && (
            <Link className="text-link" href={patternUrl(pattern.area)}>
              <LinkLabel>同类题型</LinkLabel>
            </Link>
          )}
          {focus && (
            <Link className="text-link" href={focusUrl(focus)}>
              <LinkLabel>返回专题</LinkLabel>
            </Link>
          )}
          {catalog.topics
            .filter((t) => q.topicIds.includes(t.id))
            .map((t) => (
              <Link key={t.id} className="text-link" href={"/topics/" + t.id}>
                <LinkLabel>{t.title}</LinkLabel>
              </Link>
            ))}
          {active && (
            <Link className="text-link" href={"/grading?attempt=" + encodeURIComponent(a.id)}>
              <LinkLabel>作答自评</LinkLabel>
            </Link>
          )}
        </div>
        <p className="muted text-xs mt-4">
          {q.source}
          {!active && (retired.has(q.id) ? " · 旧版练习，仅供回看" : " · 已撤回，仅保留历史解析")}
        </p>
        <div className="rule" />
        <div className="actions">
          {next ? (
            <Link className="btn" href={"/practice?run=" + run.id}>
              下一题
              <ArrowRight size={17} />
            </Link>
          ) : (
            <Link
              className="btn"
              href={
                pattern && inRun && run.ids.every((id) => patternFor(id))
                  ? patternUrl(pattern.area)
                  : group
                    ? focusUrl(group)
                    : inRun
                      ? "/records"
                      : "/practice"
              }
            >
              {inRun ? "完成练习" : "更多练习"}
              <ArrowRight size={17} />
            </Link>
          )}
          {active && (
            <button className="btn secondary" onClick={() => start([q.id])}>
              <RefreshCcw size={16} />
              重新练习
            </button>
          )}
          {active && (!entry || entry.mastered) ? (
            <button
              className="btn secondary"
              onClick={() => learn((s) => addMistake(s, q.id, new Date().toISOString()))}
            >
              <BookMarked size={16} />
              加入错题本
            </button>
          ) : (
            <Link href="/mistakes" className="text-link">
              查看错题本
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
