"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { catalog } from "../content";
import { yearOptions } from "../content/papers";
import { Select } from "@/components/ui";
import { archive } from "../analysis/archive";
import { kinds, groupPapers, type Occurrence } from "../analysis/model";
import { shuffle } from "../learning";
import { collectExams } from "./related";
import { readRating } from "./ratings";
import { ExamReader } from "./reader";

const labels = (list: { id: string; title: string }[]) =>
  Object.fromEntries(list.map((t) => [t.id, t.title]));
const all = groupPapers(archive).items;

export function ExamSetup() {
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [year, setYear] = useState("");
  const [kind, setKind] = useState("");
  const [rating, setRating] = useState("");
  const [random, setRandom] = useState(false);
  const [rows, setRows] = useState<Occurrence[]>([]);
  const { topics, chapters, papers } = catalog;
  const lessons = topics.filter((t) => !chapter || t.chapterId === chapter);
  const selected = lessons.filter((t) => !topic || t.id === topic);
  const linked = chapter || topic ? collectExams(selected.map((t) => t.page)) : all;
  const matches = linked.filter(
    (q) =>
      (!year || "y" + q.paper.year === year) &&
      (!kind || q.kind === kind) &&
      (!rating || (readRating(q) || "未自评") === rating),
  );
  return (
    <>
      <section className="panel article">
        <h2 className="first-title">真题自练</h2>
        <div className="filters">
          <Select
            label="章节"
            value={chapter}
            onChange={(v) => {
              setChapter(v);
              setTopic("");
            }}
            options={{ "": "全部章节", ...labels(chapters) }}
          />
          <Select
            label="知识点"
            value={topic}
            onChange={setTopic}
            options={{ "": "全部知识点", ...labels(lessons) }}
          />
          <Select
            label="考试年份"
            value={year}
            onChange={setYear}
            options={yearOptions(papers, "全部年份")}
          />
          <Select
            label="真题题型"
            value={kind}
            onChange={setKind}
            options={{ "": "全部题型", ...Object.fromEntries(kinds.map((k) => [k, k + "题"])) }}
          />
          <Select
            label="自评状态"
            value={rating}
            onChange={setRating}
            options={{ "": "全部状态", 未自评: "未自评", 再练一次: "再练一次", 已掌握: "已掌握" }}
          />
          <Select
            label="练习顺序"
            value={random ? "random" : "ordered"}
            onChange={(v) => setRandom(v === "random")}
            options={{ ordered: "顺序练习", random: "随机练习" }}
          />
        </div>
        <p className="muted">
          {matches.length
            ? "同一题只练一次。830 为历史对照，解答供核对，自评单独保存。"
            : "当前范围没有匹配的真题。可调整范围，或切换到巩固练习。"}
        </p>
        <button
          className="btn mt-5"
          disabled={!matches.length}
          onClick={() => setRows(random ? shuffle(matches, Math.random) : matches)}
        >
          开始真题自练（{matches.length} 题）
          <ArrowRight size={17} />
        </button>
      </section>
      {rows.length > 0 && <ExamReader rows={rows} start={0} close={() => setRows([])} />}
    </>
  );
}
