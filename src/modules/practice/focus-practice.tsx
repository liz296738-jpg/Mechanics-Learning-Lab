"use client";

import Link from "next/link";
import { ArrowRight, ChevronRight, RotateCcw, Check, CircleDashed, Bookmark } from "lucide-react";
import { useOriginalIndex } from "@/components/use-original";
import { useStudy } from "../study/provider";
import { difficultyLabels, questionTypeLabels } from "../content";
import { focusSets, focusUrl, type FocusSet } from "../content/pilot";
import { reviewHref } from "./review-link";
import styles from "./focus.module.css";

function Model({ section }: { section: FocusSet["id"] }) {
  return (
    <svg
      viewBox="0 0 106 55"
      width="106"
      height="55"
      aria-hidden="true"
      fill="none"
      stroke="#214655"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {section === "statics" ? (
        <path
          d="M14 12v34h74zM13 10h4v4h-4zM13 44h4v4h-4zM86 44h4v4h-4zM57 9v17m-4-4 4 4 4-4"
          fill="#cdf1e8"
        />
      ) : section === "axial" ? (
        <path
          d="M18 19h36v5h30v10H54v5H18zM54 19v20M18 29H3l5-4m-5 4 5 4M84 29h18l-5-4m5 4-5 4"
          fill="#cdf1e8"
        />
      ) : section === "stress" ? (
        <path
          d="M37 12h32v32H37zM37 28H14l5-4m-5 4 5 4M69 28h23l-5-4m5 4-5 4M37 37l32-18"
          fill="#cdf1e8"
        />
      ) : section === "beam" ? (
        <>
          <path d="M13 33h80v5H13zM13 38l-6 9h12z" fill="#a5dfd6" />
          <circle cx="93" cy="43" r="4" fill="#bfe9e2" />
          <path d="M4 48h18m62 0h18M6 51l3-3m3 3 3-3m71 3 3-3m4 3 3-3" />
          <path
            stroke="#eb7638"
            d="M29 8h48M29 8v21m-3-5 3 5 3-5M45 8v21m-3-5 3 5 3-5M61 8v21m-3-5 3 5 3-5M77 8v21m-3-5 3 5 3-5"
          />
        </>
      ) : section === "shaft" ? (
        <>
          <path d="M25 14H81V40H25C17 40 17 14 25 14Z" fill="#cdf1e8" />
          <ellipse cx="81" cy="27" rx="5.5" ry="13" fill="#9fdbcd" />
          <path d="M19 27h68" strokeWidth="1" strokeDasharray="7 3 1 3" />
          <path
            stroke="#eb7638"
            strokeWidth="2.2"
            d="M25 27H3m6-3-6 3 6 3m72-3h22m-6-3 6 3-6 3M55 41c-2 12-13 3-13-14s11-26 13-14m-4-4 4 4 2-6"
          />
        </>
      ) : (
        <>
          <path d="M50 16h6v26h-6z" fill="#a6dfd6" />
          <path d="M53 16Q24 29 53 42M53 16Q82 29 53 42" stroke="#168477" strokeDasharray="3 3" />
          <path d="M53 42l-7 8h14zM39 51h28M43 54l3-3m4 3 3-3m4 3 3-3" fill="#bce6dd" />
          <circle cx="53" cy="16" r="2.8" fill="#fff" />
          <path d="M53 2v9m-3-4 3 4 3-4" strokeWidth="2.1" stroke="#eb7638" />
        </>
      )}
    </svg>
  );
}

export function FocusPractice({ set }: { set: FocusSet }) {
  const { learning, start } = useStudy();
  const originals = useOriginalIndex();
  const latest = new Map(learning.attempts.map((a) => [a.questionId, a]));
  const ids = set.questions.map((q) => q.id);
  const originalCount = ids.filter((id) => originals[id]).length;
  const fresh = ids.filter((id) => !latest.has(id));
  const wrong = ids.filter((id) => learning.mistakes[id]?.mastered === false);
  const remaining = fresh.length || ids.length;
  return (
    <>
      <nav className={styles.groups} aria-label="强化专题">
        {focusSets.map((group) => (
          <Link
            key={group.id}
            className={styles.group}
            href={focusUrl(group)}
            scroll={false}
            aria-current={group.id === set.id ? "page" : undefined}
          >
            <Model section={group.id} />
            <span>{group.label}</span>
            <small>
              已答 {group.questions.filter((q) => latest.has(q.id)).length} / {group.questions.length}
            </small>
          </Link>
        ))}
      </nav>
      <section className={"panel " + styles.sheet}>
        <header>
          <div>
            <h2>{set.title}</h2>
            <p>
              精选 {ids.length} 题 · {originalCount ? originalCount + " 题附原解" : "每题配图与详解"}
            </p>
          </div>
          <div className={styles.start}>
            {wrong.length > 0 && (
              <button className="btn secondary" onClick={() => start(wrong)}>
                <RotateCcw size={15} aria-hidden="true" />
                错题重练（{wrong.length}）
              </button>
            )}
            <button className="btn" onClick={() => start(fresh.length ? fresh : ids)}>
              {fresh.length === 0 ? "重练全组" : fresh.length === ids.length ? "开始整组" : "练未答题"}（
              {remaining}）
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </header>
        <ol>
          {set.questions.map((q, index) => {
            const attempt = latest.get(q.id);
            const result = attempt?.correct ?? attempt?.selfRated;
            const saved = learning.favorites.includes(q.id);
            return (
              <li key={q.id}>
                <button className={styles.pick} onClick={() => start([q.id])}>
                  <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.topic}>
                    <b>
                      {set.titles[index]}{" "}
                      {saved && <Bookmark size={14} fill="currentColor" aria-label="已收藏" />}
                    </b>
                    <small>
                      {difficultyLabels[q.difficulty]} · {questionTypeLabels[q.type]} · {q.score} 分
                      {originals[q.id] && " · " + originals[q.id].source + "原解"}
                    </small>
                  </span>
                  {!attempt && <ChevronRight className="accent" size={17} aria-hidden="true" />}
                </button>
                {attempt && (
                  <Link
                    href={reviewHref(attempt.id)}
                    className={styles.review}
                    aria-label={
                      "第 " +
                      (index + 1) +
                      " 题，" +
                      (result == null ? "待自评" : result ? "已答对" : "需复习") +
                      "，查看解析"
                    }
                  >
                    {result == null ? (
                      <CircleDashed size={16} />
                    ) : result ? (
                      <Check size={16} />
                    ) : (
                      <RotateCcw size={15} />
                    )}
                    {result == null ? "待自评" : "看解析"}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
