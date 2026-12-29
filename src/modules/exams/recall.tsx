"use client";

import { reviewHref } from "@/modules/practice/review-link";

import Link from "next/link";
import { ArrowRight, ChevronRight, FileText, BookOpen, Check, RotateCcw } from "lucide-react";
import { useStudy } from "@/modules/study/provider";
import {
  recallGroups,
  recallItems,
  recallOf,
  recallPDF,
  recallPath,
} from "@/modules/content/recall2027";
import { Back, Progress } from "@/components/ui";
import styles from "./recall.module.css";

export function RecallLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link href={recallPath} className={styles.link}>
      <span className={styles.icon}>
        <FileText size={21} />
      </span>
      <span className={styles.linkText}>
        <strong>2027 年 819 工程力学 · 回忆重构卷</strong>
        {!compact && <small>考生回忆整理，共 12 题。独立练习，不计入历年真题统计。</small>}
      </span>
      <span className={styles.action}>
        查看试卷
        <ChevronRight size={16} />
      </span>
    </Link>
  );
}

export function TopicRecall({ topic }: { topic: string }) {
  const { start, ready } = useStudy();
  const rows = recallItems.filter((item) => item.topicIds.includes(topic));
  if (!rows.length) return null;
  return (
    <div className={styles.topic}>
      <Link className="text-link" href={recallPath}>
        2027 年回忆重构卷 <ChevronRight size={16} />
      </Link>
      {rows.map((item) => (
        <button key={item.id} disabled={!ready} onClick={() => start([item.id], topic)}>
          <span>
            {item.label}　{item.title}
          </span>
          <ArrowRight size={16} />
        </button>
      ))}
    </div>
  );
}

export function RecallPaper() {
  const { ready, run, learning, start, catalog } = useStudy();
  const attempts = new Map(learning.attempts.map((a) => [a.questionId, a]));
  const completed = recallItems.filter((q) => attempts.has(q.id)).length;
  const pending = recallItems.filter((q) => learning.mistakes[q.id]?.mastered === false);
  const resume = run && run.ids.length > run.submitted.length && run.ids.every((id) => recallOf(id));
  const sectionTitles = new Map(catalog.topics.map((t) => [t.id, t.title]));
  return (
    <div className={styles.page}>
      <Back href="/papers">历年真题</Back>
      <section className={styles.cover}>
        <div className={styles.description}>
          <span className={styles.eyebrow}>西南科技大学　/　考生回忆重构版</span>
          <h1>2027 年 819 工程力学</h1>
          <div className={styles.counts}>
            {recallGroups.map((g) => (
              <span key={g.type}>
                {g.label}题 <b>{g.items.length}</b>
              </span>
            ))}
          </div>
          <p>
            本卷根据考生回忆整理，部分题图、选项和条件经过补充，非官方原卷。原文未列分值。参考解析由本站编写，本卷不计入历年考情统计。
          </p>
          <div className="actions mt-5">
            <button
              className="btn"
              disabled={!ready}
              onClick={() => start(recallItems.map((q) => q.id))}
            >
              开始整卷练习 <ArrowRight size={16} />
            </button>
            <a href={recallPDF} className="btn secondary" target="_blank" rel="noopener noreferrer">
              <FileText size={16} /> 查看 PDF · 5 页
            </a>
          </div>
        </div>
        <div className={styles.progress}>
          <div className="flex justify-between items-center gap-2">
            <b>练习进度</b>
            <span>
              {completed} / {recallItems.length} 题
            </span>
          </div>
          <Progress value={(100 * completed) / recallItems.length} label="已作答比例" />
          <p>单选题自动判分，填空和计算题可在纸上完成，再对照解析自评。</p>
          {resume && (
            <Link className="text-link" href={"/practice?run=" + run.id}>
              继续上次练习 <ArrowRight size={15} />
            </Link>
          )}
          {pending.length > 0 && (
            <button className="text-link" onClick={() => start(pending.map((q) => q.id))}>
              <RotateCcw size={15} /> 重练错题（{pending.length} 题）
            </button>
          )}
        </div>
      </section>
      {recallGroups.map((g) => (
        <section className={"panel " + styles.section} key={g.type}>
          <div className={styles.sectionHeader}>
            <h2>
              {g.label}题 <small>{g.items.length} 题</small>
            </h2>
            <button
              className="text-link"
              disabled={!ready}
              onClick={() => start(g.items.map((q) => q.id))}
            >
              练习本组 <ArrowRight size={15} />
            </button>
          </div>
          {g.items.map((item) => {
            const attempt = attempts.get(item.id);
            const result = attempt?.correct ?? attempt?.selfRated;
            const label = !attempt
              ? ""
              : result === null
                ? "待自评"
                : attempt.correct !== null
                  ? result
                    ? "答对"
                    : "答错"
                  : result
                    ? "自评正确"
                    : "自评错误";
            return (
              <div key={item.id} className={styles.row}>
                <span className={styles.num}>{item.number}</span>
                <div className={styles.title}>
                  <button disabled={!ready} onClick={() => start([item.id])}>
                    {item.title}
                  </button>
                  <Link href={"/topics/" + item.topicIds[0]}>
                    <BookOpen size={14} />
                    {sectionTitles.get(item.topicIds[0])}
                  </Link>
                </div>
                <div className={styles.tools}>
                  {attempt && (
                    <Link href={reviewHref(attempt.id)} className={styles.last}>
                      {result && <Check size={14} />}
                      {label} · 看解析
                    </Link>
                  )}
                  <button
                    className="text-link"
                    aria-label={item.label + " " + item.title}
                    disabled={!ready}
                    onClick={() => start([item.id])}
                  >
                    {attempt ? "再练" : "做题"}
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
