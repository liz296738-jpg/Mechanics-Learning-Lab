"use client";

import Link from "next/link";
import { recallOf, recallPath } from "../content/recall2027";
import { useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { useStudy } from "@/modules/study/provider";
import { Rich } from "@/components/markdown";
import { QuestionDiagram } from "@/components/drawing";
import { difficultyLabels, questionTypeLabels, type Question } from "@/modules/content";
import { isObjective, toggleFavorite } from "@/modules/learning";

export function Favorite({ id }: { id: string }) {
  const { learning, learn } = useStudy();
  const saved = learning.favorites.includes(id);
  return (
    <button
      className="text-link"
      aria-pressed={saved}
      onClick={() => learn((s) => toggleFavorite(s, id))}
    >
      <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
      {saved ? "已收藏" : "收藏"}
    </button>
  );
}

export function QuestionHeading({ question: q }: { question: Question }) {
  const recall = recallOf(q.id);
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <div className="flex items-center gap-2 text-sm muted flex-wrap">
        <span className="tag">{questionTypeLabels[q.type]}</span>
        {recall ? (
          <Link href={recallPath} className="text-link">
            2027 回忆重构卷 · {recall.number}
          </Link>
        ) : (
          <>
            {difficultyLabels[q.difficulty]} · {q.score} 分
          </>
        )}
      </div>
      <Favorite id={q.id} />
    </div>
  );
}

export function QuestionBody({ question: q }: { question: Question }) {
  return (
    <>
      <div className="stem">
        <Rich>{q.stem}</Rich>
      </div>
      <QuestionDiagram question={q} />
    </>
  );
}

export function AnswerForm({
  question: q,
  runId,
  small = false,
}: {
  question: Question;
  runId?: string;
  small?: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { answer, ready } = useStudy();
  const objective = isObjective(q);
  const multi = q.type === "multiple";
  function choose(letter: string) {
    setSelected((previous) =>
      !multi
        ? [letter]
        : previous.includes(letter)
          ? previous.filter((x) => x !== letter)
          : [...previous, letter].sort(),
    );
  }
  function save() {
    if (busy) return;
    setBusy(true);
    try {
      answer(q.id, selected, runId);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "无法提交，请重新打开练习。");
    }
  }
  return (
    <div className={"answer-form" + (small ? " mini-form" : "")}>
      <QuestionBody question={q} />
      {multi && <p className="muted text-sm mt-2">选择所有正确选项，全部选对才计为正确。</p>}
      {objective ? (
        <div className="options" role="group" aria-label="选择答案">
          {q.options.map((option, i) => {
            const letter = String.fromCharCode(65 + i);
            return (
              <button
                className="option"
                key={letter}
                aria-pressed={selected.includes(letter)}
                onClick={() => choose(letter)}
              >
                <span className={multi ? "letter multiple" : "letter"}>{letter}</span>
                <Rich>{option}</Rich>
                {selected.includes(letter) && <Check size={17} className="ml-auto" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-5">
          <label className="field">
            我的作答（选填）
            <textarea
              rows={4}
              value={selected[0] ?? ""}
              maxLength={10000}
              placeholder="写下你的思路，或在纸上完成后直接查看解析。"
              onChange={(e) => setSelected(e.target.value ? [e.target.value] : [])}
            />
          </label>
          <p className="muted text-sm mt-2">此题采用自评，提交后对照参考解答自行判断。</p>
        </div>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn submit"
        disabled={!ready || busy || (objective && !selected.length)}
        onClick={save}
      >
        {busy ? "提交中…" : objective ? "提交答案" : "提交并查看解析"}
      </button>
    </div>
  );
}
