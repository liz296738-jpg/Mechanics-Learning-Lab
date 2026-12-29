"use client";

import { RecallLink } from "@/modules/exams/recall";
import { recallGroups } from "@/modules/content/recall2027";
import { useState } from "react";
import Link from "next/link";
import { FileText, ChartNoAxesCombined } from "lucide-react";
import { Empty, PageHeading, Select } from "@/components/ui";
import { useStudy } from "@/modules/study/provider";
import { yearOptions, byYear } from "@/modules/content/papers";
import { archive } from "@/modules/analysis/archive";
import { groupPapers, type Occurrence } from "@/modules/analysis/model";
import { ExamReader } from "@/modules/exams/reader";
import { usePreviewAvailable } from "@/modules/exams/use-preview";

export default function Papers() {
  const {
    catalog: { papers, school, subject },
  } = useStudy();
  const [code, setCode] = useState("");
  const [year, setYear] = useState("");
  const [kind, setKind] = useState("");
  const [reader, setReader] = useState<Occurrence[]>([]);
  const available = usePreviewAvailable();
  const hasRecall =
    (!year || year === "y2027") &&
    (!code || code === subject.code) &&
    (!kind || recallGroups.some((g) => g.label === kind));
  const kinds = [...new Set(papers.flatMap((p) => Object.keys(p.counts)))];
  const rows = byYear(papers, year).filter(
    (p) => (!code || code === p.code) && (!kind || p.counts[kind] > 0),
  );
  return (
    <>
      <PageHeading title="历年真题" subtitle={school.name + " · 试卷索引"}>
        <Link href="/analysis" className="btn secondary">
          <ChartNoAxesCombined size={18} />
          考情分析
        </Link>
      </PageHeading>
      <section className="panel item mb-5">
        <div className="filters !mt-0">
          <Select
            label="考试科目"
            value={code}
            onChange={setCode}
            options={{
              "": "全部科目",
              ...Object.fromEntries(papers.map((p) => [p.code, p.code + " " + subject.name])),
            }}
          />
          <Select
            label="年份"
            value={year}
            onChange={setYear}
            options={Object.assign(
              { "": "全部年份", y2027: "2027 年 · 回忆重构" },
              yearOptions(papers, "全部年份"),
            )}
          />
          <Select
            label="包含题型"
            value={kind}
            onChange={setKind}
            options={{ "": "全部题型", ...Object.fromEntries(kinds.map((k) => [k, k + "题"])) }}
          />
        </div>
        {year !== "y2027" && (
          <p className="muted text-sm">
            历年索引共 {rows.length} 份试卷，
            {rows.reduce((n, p) => n + (kind ? p.counts[kind] : p.total), 0)} 道题。
            {available
              ? "先独立作答，再查看分步详解。真题自评与正式成绩分开。"
              : "可按卷查阅题号、考点与分值。索引不含原卷题面和解答。"}
          </p>
        )}
      </section>
      {hasRecall && (
        <div className="mb-5">
          <RecallLink />
        </div>
      )}
      {!rows.length && !hasRecall ? (
        <Empty
          title="未收录符合条件的试卷"
          text="可以调整科目、年份或题型。"
          href="/practice"
          action="前往专项练习"
        />
      ) : (
        <div className="papers">
          {rows.map((p) => (
            <section className="panel item" key={p.id}>
              <div className="flex items-center justify-between mb-4">
                <span className="tile">
                  <FileText size={22} />
                </span>
                <span className="tag">
                  {p.inferred ? "年份据索引推定" : p.code === subject.code ? "试卷索引" : "历史对照"}
                </span>
              </div>
              <h2>
                {p.year} 年 · {p.code} {p.title}
              </h2>
              <p className="text-sm muted mt-2">
                {p.total} 道题 · 卷面 {p.score} 分{kind && " · " + kind + "题 " + p.counts[kind] + " 道"}
              </p>
              <div className="actions mt-4">
                {available && (
                  <button
                    className="btn"
                    onClick={() =>
                      setReader(
                        groupPapers(archive.filter((a) => a.id === p.id)).items.filter(
                          (q) => !kind || q.kind === kind,
                        ),
                      )
                    }
                  >
                    练习{kind ? kind + "题" : "真题"}与查答案
                  </button>
                )}
                <Link className="text-link" href={"/analysis?paper=" + p.id}>
                  查看逐题考点 ↗
                </Link>
              </div>
              <details className="mt-4 text-sm">
                <summary>查看题型与索引来源</summary>
                <p className="mb-2">
                  {Object.entries(p.counts)
                    .filter(([, count]) => count > 0)
                    .map(([name, count]) => name + " " + count + " 道")
                    .join(" · ")}
                </p>
                <p>{p.source}</p>
                <p className="muted mt-1">{p.note}</p>
              </details>
            </section>
          ))}
        </div>
      )}
      {reader.length > 0 && <ExamReader rows={reader} start={0} close={() => setReader([])} />}
    </>
  );
}
