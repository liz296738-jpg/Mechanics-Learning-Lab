"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle, GraduationCap } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { useState } from "react";
import { ChapterIcon } from "@/modules/course/chapter-icon";
import { relatedExams, collectExams } from "@/modules/exams/related";
import { useStudy } from "@/modules/study/provider";

export default function Course() {
  const {
    catalog: { school, subject, course, topics, chapters },
    learning,
    questions,
  } = useStudy();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const exams = collectExams(topics.map((t) => t.page));
  const primary = exams.filter((q) => q.paper.code === subject.code).length;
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
              {topics.length} 个知识点 · {questions.length} 道练习 · {exams.length} 道关联真题 （本专业课{" "}
              {primary} 道，历史对照 {exams.length - primary} 道）
            </p>
          </div>
        </div>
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
                return (
                  <Link href={"/topics/" + t.id} className="lesson-line" key={t.id} prefetch={false}>
                    {done ? (
                      <CheckCircle2 size={18} className="accent" />
                    ) : (
                      <Circle size={18} className="muted" />
                    )}
                    <span className="mr-auto">{t.title}</span>
                    <small>
                      {done
                        ? "已学"
                        : learning.lastTopicId === t.id
                          ? "继续学习"
                          : relatedExams(t.page).length
                            ? relatedExams(t.page).length + " 道真题"
                            : "原创练习"}
                    </small>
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
