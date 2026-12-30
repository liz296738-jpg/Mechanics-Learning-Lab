"use client";

import { retired } from "../content/retired";
import { reviewHref } from "@/modules/practice/review-link";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bookmark, BookMarked, RefreshCcw } from "lucide-react";
import { Empty, Loading, PageHeading } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { QuestionDiagram } from "@/components/drawing";
import { useStudy } from "./provider";
import { setMastered } from "@/modules/learning";
import { questionTypeLabels } from "@/modules/content";
import { Favorite } from "@/modules/practice/answers";

export function Library({ mode }: { mode: "mistakes" | "favorites" }) {
  const { learning, learn, ready, start, questions, imports } = useStudy();
  const [mastered, setTab] = useState(false);
  if (!ready) return <Loading />;
  const errors = mode === "mistakes";
  const all = [
    ...questions,
    ...retired.values(),
    ...imports.filter((i) => i.status === "withdrawn").map((i) => i.question),
  ];
  const ids = errors
    ? Object.keys(learning.mistakes).sort((a, b) =>
        learning.mistakes[b].at.localeCompare(learning.mistakes[a].at),
      )
    : [...learning.favorites].reverse();
  const rows = ids.filter((id) => !errors || learning.mistakes[id].mastered === mastered);
  const available = rows.filter((id) => questions.some((q) => q.id === id));
  return (
    <>
      <PageHeading
        title={errors ? "错题本" : "我的收藏"}
        subtitle={
          errors
            ? "重练答对后自动标记为已掌握，历次作答仍然保留。"
            : "收藏值得反复推敲的题目，随时回来练习。"
        }
      >
        {available.length > 0 && (
          <button className="btn" onClick={() => start(available)}>
            全部练习（{available.length}）<ArrowRight size={16} />
          </button>
        )}
      </PageHeading>
      {errors && (
        <div className="tabs">
          {[false, true].map((m) => (
            <button key={String(m)} aria-pressed={mastered === m} onClick={() => setTab(m)}>
              {m ? "已掌握" : "待复习"}（
              {ids.filter((id) => learning.mistakes[id].mastered === m).length}）
            </button>
          ))}
        </div>
      )}
      {!rows.length ? (
        <Empty
          title={errors ? (mastered ? "暂无已掌握的错题" : "暂无待复习错题") : "还没有收藏题目"}
          text={
            errors
              ? "客观题答错会自动收录，主观题可自评或手动加入。"
              : "答题时点击收藏按钮，就能在这里找到它。"
          }
          icon={errors ? BookMarked : Bookmark}
          href="/practice"
          action="去练习"
        />
      ) : (
        <div className="stack">
          {rows.map((id) => {
            const q = all.find((item) => item.id === id);
            const last = learning.attempts.findLast((a) => a.questionId === id);
            if (!q) return null;
            return (
              <section className="panel item" key={id}>
                <div className="flex gap-3 items-center mb-3">
                  <span className="tag">{questionTypeLabels[q.type]}</span>
                  {errors && (
                    <small className="muted mr-auto">错答 {learning.mistakes[id].count} 次</small>
                  )}
                  <div className="ml-auto">
                    <Favorite id={id} />
                  </div>
                </div>
                <div className="item-title">
                  <Rich>{q.stem}</Rich>
                </div>
                <QuestionDiagram question={q} />
                <div className="actions mt-4">
                  {available.includes(id) ? (
                    <button className="btn" onClick={() => start([id])}>
                      <RefreshCcw size={15} />
                      重新练习
                    </button>
                  ) : (
                    <small className="muted">{retired.has(id) ? "旧版练习 · 仅供回看" : "已撤回"}</small>
                  )}
                  {errors && (
                    <button
                      className="btn secondary"
                      onClick={() => learn((s) => setMastered(s, id, !mastered))}
                    >
                      {mastered ? "恢复待复习" : "标记已掌握"}
                    </button>
                  )}
                  {last && (
                    <Link className="text-link" href={reviewHref(last.id)}>
                      上次解析
                    </Link>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
