"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { catalog } from "../content";
import { relatedExams } from "./related";
import { ExamReader } from "./reader";
import { usePreviewAvailable } from "./use-preview";
import styles from "./lesson-exams.module.css";

export function LessonExams({ page }: { page?: number }) {
  const rows = relatedExams(page);
  const [start, setStart] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const available = usePreviewAvailable();
  if (!rows.length)
    return (
      <p className="muted text-sm">
        已收录试卷中暂未找到直接对应的真题。本节可做原创配套练习并查看详解。
      </p>
    );
  const shown = all ? rows : rows.slice(0, 3);
  return (
    <>
      <section className={styles.list} aria-label="关联历年真题">
        <div className={styles.header}>
          <h3>历年真题 · {rows.length} 道</h3>
          {available && (
            <button className="btn" onClick={() => setStart(0)}>
              真题自练 <ArrowRight size={16} />
            </button>
          )}
        </div>
        <p className="text-sm muted">
          {available
            ? "先作答再核对详解。自评独立保存，不计入客观正确率。"
            : "点击题号查看对应试卷的考点与分值。下方可做配套练习。"}
        </p>
        {shown.map((q, i) => {
          const body = (
            <>
              <div>
                <b>
                  {q.paper.year}
                  {q.paper.section ? " " + q.paper.section + " 卷" : " 年"} · {q.kind} {q.number}
                </b>
                <small>
                  {q.paper.code} {q.paper.code !== catalog.subject.code ? "历史对照 · " : " · "}
                  {q.paper.inferred && "年份据索引推定 · "}
                  {q.note && "附原卷说明 · "}
                  {q.detail}
                </small>
              </div>
              <span>{q.points} 分</span>
              <ChevronRight size={16} />
            </>
          );
          const key = q.paper.id + q.number;
          return available ? (
            <button key={key} className={styles.entry} onClick={() => setStart(i)}>
              {body}
            </button>
          ) : (
            <Link key={key} className={styles.entry} href={"/analysis?paper=" + q.paper.id}>
              {body}
            </Link>
          );
        })}
        {rows.length > 3 && (
          <button className="text-link mt-3" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "收起题目" : "展开全部 " + rows.length + " 道真题"}
          </button>
        )}
      </section>
      {start !== null && <ExamReader rows={rows} start={start} close={() => setStart(null)} />}
    </>
  );
}
