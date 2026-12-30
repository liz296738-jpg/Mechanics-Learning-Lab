"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle, GraduationCap } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { useState } from "react";
import { ChapterIcon } from "@/modules/course/chapter-icon";
import { practiceGroups } from "@/modules/content/patterns";
import { patternName, extraName } from "@/modules/content/practice-labels";
import { useStudy } from "@/modules/study/provider";

export default function Course() {
  const {
    catalog: { school, subject, course, topics, chapters },
    learning,
    questions,
  } = useStudy();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const all = practiceGroups(questions);
  const filtered = topics.filter(
    (t) =>
      (!group || t.chapterId === group) &&
      [t.title, t.summary, t.body, chapters.find((c) => c.id === t.chapterId)?.title]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <PageHeading title="课程目录" subtitle={school.name + " · 考研专业课 · 大题精练版"}>
        <Link className="btn secondary" href="/practice">
          专项练习
          <ChevronRight size={16} />
        </Link>
      </PageHeading>
      <div className="panel p-5 mb-5">
        <div className="flex items-center gap-4">
          <span className="tile">
            <GraduationCap size={23} />
          </span>
          <div>
            <h2>
              {subject.code} {course.name}
            </h2>
            <p className="mt-1 muted text-sm">
              {topics.length} 个知识点 · {all.total} 道练习
            </p>
            <p className="lesson-counts">
              <span>
                {patternName} {all.key.length} 题
              </span>
              <span>
                {extraName} {all.extra.length} 题
              </span>
            </p>
          </div>
        </div>
        <p className="muted text-sm mt-4">
          {patternName}围绕历年考点编写，{extraName}
          用于巩固和强化。同一题关联多个知识点时，全课只计一次。
        </p>
        <div className="course-filters">
          <input
            type="search"
            aria-label="查找知识点"
            placeholder="查找知识点，如压杆稳定、弯矩图"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select aria-label="按章节查看" value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">全部章节</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}　{c.title}
              </option>
            ))}
          </select>
        </div>
        {(query || group) && (
          <p className="muted mt-3 text-sm" role="status">
            找到 {filtered.length} 个知识点　
            <button
              className="text-link"
              onClick={() => {
                setGroup("");
                setQuery("");
              }}
            >
              清除筛选
            </button>
          </p>
        )}
      </div>
      <div className="course-grid">
        {chapters.map((chapter) => {
          const lessons = filtered.filter((t) => t.chapterId === chapter.id);
          if (!lessons.length) return null;
          return (
            <section className="panel chapter-card" key={chapter.id} id={chapter.id}>
              <div className="chapter-intro">
                <ChapterIcon id={chapter.id} />
                <div>
                  <h2>
                    {chapter.label}　{chapter.title}
                  </h2>
                  <p className="muted text-sm mt-1.5">{chapter.summary}</p>
                </div>
              </div>
              {lessons.map((t) => {
                const done = learning.completed.includes(t.id);
                const { key, extra, total } = practiceGroups(questions, t.id);
                const status = done ? "已学" : learning.lastTopicId === t.id ? "继续学习" : "";
                return (
                  <Link href={"/topics/" + t.id} className="lesson-line" key={t.id} prefetch={false}>
                    {done ? (
                      <CheckCircle2 size={18} className="accent" />
                    ) : (
                      <Circle size={18} className="muted" />
                    )}
                    <div className="lesson-copy">
                      <div className="lesson-title">
                        <span>{t.title}</span>
                        <small>共 {total} 题</small>
                      </div>
                      <small className="lesson-counts">
                        {key.length > 0 && (
                          <span className="lesson-key">
                            {patternName} {key.length} 题
                          </span>
                        )}
                        <span>
                          {extraName} {extra.length} 题
                        </span>
                        {status && <span className="lesson-state">{status}</span>}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
