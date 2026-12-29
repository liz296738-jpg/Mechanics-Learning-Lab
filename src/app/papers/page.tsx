"use client";

import { RecallLink } from "@/modules/exams/recall";
import { recallGroups } from "@/modules/content/recall2027";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { BookOpen, FileText, ChartNoAxesCombined, PenLine } from "lucide-react";
import { Empty, LinkLabel, PageHeading, Select } from "@/components/ui";
import { useStudy } from "@/modules/study/provider";
import { yearOptions, byYear } from "@/modules/content/papers";
import { archive } from "@/modules/analysis/archive";
import { groupPapers, type Occurrence } from "@/modules/analysis/model";
import { ExamReader } from "@/modules/exams/reader";
import { paperKey } from "@/modules/exams/published";
import styles from "./papers.module.css";

export default function Papers() {
  return (
    <Suspense fallback={<PaperList />}>
      <FilteredList />
    </Suspense>
  );
}

function FilteredList() {
  const search = useSearchParams();
  return <PaperList query={search.toString()} />;
}

function PaperList({ query = "" }: { query?: string }) {
  const {
    catalog: { papers, school, subject },
  } = useStudy();
  const search = new URLSearchParams(query);
  const code = search.get("code") ?? "";
  const year = search.get("year") ?? "";
  const kind = search.get("kind") ?? "";
  const filter = (key: string) => (value: string) => {
    if (value) search.set(key, value);
    else search.delete(key);
    window.history.replaceState(null, "", window.location.pathname + (search.size ? "?" + search : ""));
  };
  const [reader, setReader] = useState<Occurrence[]>([]);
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
      <PageHeading title="历年真题" subtitle={school.name + " · 工程力学"}>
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
            onChange={filter("code")}
            options={{
              "": "全部科目",
              ...Object.fromEntries(papers.map((p) => [p.code, p.code + " " + subject.name])),
            }}
          />
          <Select
            label="年份"
            value={year}
            onChange={filter("year")}
            options={Object.assign(
              { "": "全部年份", y2027: "2027 年 · 回忆重构" },
              yearOptions(papers, "全部年份"),
            )}
          />
          <Select
            label="包含题型"
            value={kind}
            onChange={filter("kind")}
            options={{ "": "全部题型", ...Object.fromEntries(kinds.map((k) => [k, k + "题"])) }}
          />
        </div>
        {year !== "y2027" && (
          <p className="muted text-sm">
            {year && rows.length ? rows[0].year : "2011–2022"} 年 · 共 {rows.length} 份试卷，
            {rows.reduce((n, p) => n + (kind ? p.counts[kind] : p.total), 0)} 道题。
            {kind && "自练仅包含所选题型，原卷保留全部题目。"}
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
                  {p.inferred ? "年份据索引推定" : p.code === subject.code ? "历年真题" : "历史对照"}
                </span>
              </div>
              <h2>
                <Link href={"/papers/" + paperKey(p)} prefetch={false}>
                  {p.year} 年 · {p.code} {p.title}
                </Link>
              </h2>
              <p className="text-sm muted mt-2">
                {p.total} 道题 · 卷面 {p.score} 分{kind && " · " + kind + "题 " + p.counts[kind] + " 道"}
              </p>
              <div className={styles.actions}>
                <Link href={"/papers/" + paperKey(p)} className="btn" prefetch={false}>
                  <BookOpen size={17} aria-hidden="true" />
                  查看原卷
                </Link>
                <button
                  className="btn secondary"
                  onClick={() =>
                    setReader(
                      groupPapers(archive.filter((a) => a.id === p.id)).items.filter(
                        (q) => !kind || q.kind === kind,
                      ),
                    )
                  }
                >
                  <PenLine size={16} aria-hidden="true" />
                  {kind ? kind + "题自练" : "真题自练"}
                </button>
              </div>
              <div className={styles.tools}>
                <Link className="text-link" href={"/analysis?paper=" + p.id}>
                  <LinkLabel>查看逐题考点</LinkLabel>
                </Link>
                <details className="text-sm">
                  <summary>题型与来源</summary>
                  <p className="mb-2">
                    {Object.entries(p.counts)
                      .filter(([, count]) => count > 0)
                      .map(([name, count]) => name + " " + count + " 道")
                      .join(" · ")}
                  </p>
                  <p>{p.source}</p>
                  <p className="muted mt-1">{p.note}</p>
                </details>
              </div>
            </section>
          ))}
        </div>
      )}
      {reader.length > 0 && <ExamReader rows={reader} start={0} close={() => setReader([])} />}
    </>
  );
}
