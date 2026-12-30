"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ListOrdered, Shuffle } from "lucide-react";
import { Back, Empty, Loading, PageHeading, Progress, Select } from "@/components/ui";
import { useStudy } from "@/modules/study/provider";
import { difficultyLabels, questionTypeLabels } from "@/modules/content";
import { filterQuestions, shuffle, type PracticeFilter } from "@/modules/learning";
import { AnswerForm, QuestionHeading } from "./answers";
import { focusFor, focusRun, focusSets, focusUrl } from "../content/pilot";
import { PatternLibrary } from "./pattern-library";
import { patternName, extraName } from "../content/practice-labels";
import { patternFor, patternUrl } from "../content/patterns";
import { FocusPractice } from "./focus-practice";
import styles from "./focus.module.css";

const labels = (list: { id: string; title: string }[]) =>
  Object.fromEntries(list.map((item) => [item.id, item.title]));

function Setup() {
  const {
    catalog: { topics, chapters },
    learning,
    run,
    start,
    questions,
  } = useStudy();
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [random, setRandom] = useState(false);
  const search = useSearchParams();
  const focus = focusSets.find((set) => set.id === search.get("focus"));
  const exam = !focus && search.get("mode") === "exams";
  function selectMode(query: string) {
    window.history.replaceState(null, "", window.location.pathname + query);
  }
  const lessons = topics.filter((t) => !chapter || t.chapterId === chapter);
  const matches = filterQuestions(questions, learning, {
    topicIds: topic ? [topic] : lessons.map((t) => t.id),
    type,
    difficulty: level,
    status: (status || undefined) as PracticeFilter["status"],
    questionIds: source
      ? questions
          .filter((q) =>
            source === "focus"
              ? focusFor(q.id)
              : source === "patterns"
                ? patternFor(q.id)
                : source === "extra"
                  ? !patternFor(q.id)
                  : !patternFor(q.id) && !focusFor(q.id),
          )
          .map((q) => q.id)
      : undefined,
  });
  return (
    <div className="reading">
      <PageHeading title="专项练习" subtitle="选择练习范围和顺序，按自己的节奏作答。" />
      <div className={styles.modes} role="group" aria-label="练习模式">
        <button className="btn secondary" aria-pressed={!exam && !focus} onClick={() => selectMode("")}>
          自主选题
        </button>
        <button
          className="btn secondary"
          aria-pressed={!!focus}
          onClick={() => {
            if (!focus) selectMode("?focus=beam");
          }}
        >
          专题强化
        </button>
        <button className="btn secondary" aria-pressed={exam} onClick={() => selectMode("?mode=exams")}>
          {patternName}
        </button>
      </div>
      {run && run.ids.length > run.submitted.length && (
        <Link className="resume" href={"/practice?run=" + run.id}>
          继续上次练习 · 已答 {run.submitted.length} / {run.ids.length} 题<ArrowRight size={17} />
        </Link>
      )}
      {focus ? (
        <FocusPractice set={focus} />
      ) : exam ? (
        <PatternLibrary embedded />
      ) : (
        <section className="panel article">
          <h2 className="first-title">练习范围</h2>
          <div className="filters">
            <Select
              label="章节"
              value={chapter}
              onChange={(id) => {
                setChapter(id);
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
              label="题型"
              value={type}
              onChange={setType}
              options={{ "": "全部题型", ...questionTypeLabels }}
            />
            <Select
              label="难度"
              value={level}
              onChange={setLevel}
              options={{ "": "全部难度", ...difficultyLabels }}
            />
            <Select
              label="做题状态"
              value={status}
              onChange={setStatus}
              options={{
                "": "不限",
                unanswered: "未作答",
                answered: "已作答",
                wrong: "错题 · 待复习",
                mastered: "错题 · 已掌握",
                favorite: "已收藏",
              }}
            />
            <Select
              label="题目来源"
              value={source}
              onChange={setSource}
              options={{
                "": "全部来源",
                patterns: patternName,
                extra: extraName,
                practice: "仅基础练习",
                focus: "仅专题强化",
              }}
            />
          </div>
          <h2>练习顺序</h2>
          <div className="actions">
            <button className="btn secondary" aria-pressed={!random} onClick={() => setRandom(false)}>
              <ListOrdered size={17} />
              顺序练习
            </button>
            <button className="btn secondary" aria-pressed={random} onClick={() => setRandom(true)}>
              <Shuffle size={17} />
              随机练习
            </button>
          </div>
          <div className="rule" />
          <p className="muted">
            {matches.length
              ? "客观题自动判分，主观题可对照解析自评。"
              : "没有符合条件的题目，试试调整筛选范围。"}
          </p>
          <button
            className="btn mt-5"
            disabled={!matches.length}
            onClick={() => start((random ? shuffle(matches, Math.random) : matches).map((q) => q.id))}
          >
            开始练习（{matches.length} 题）
            <ArrowRight size={17} />
          </button>
        </section>
      )}
    </div>
  );
}

export function Practice() {
  const runId = useSearchParams().get("run");
  const { ready, run, questions } = useStudy();
  if (!ready) return <Loading />;
  if (!runId) return <Setup />;
  if (!run || runId !== run.id)
    return (
      <Empty
        title="这轮练习已结束"
        text="已提交的答案可在学习记录中查看。"
        href="/practice"
        action="重新选题"
      />
    );
  const step = run.submitted.length;
  const focus = focusRun(run.ids);
  const q = questions.find((q) => q.id === run.ids[step]);
  if (step >= run.ids.length)
    return (
      <Empty
        title="本轮练习已完成"
        text={"已提交 " + step + " 道题。"}
        href="/records"
        action="查看记录"
      />
    );
  if (!q) return <Empty title="题目已撤回" href="/practice" action="重新选题" />;
  return (
    <div className="reading">
      <Back
        href={
          focus ? focusUrl(focus) : patternFor(q.id) ? patternUrl(patternFor(q.id)!.area) : "/practice"
        }
      >
        {focus ? focus.title : "返回选题"}
      </Back>
      <div className="run-progress">
        <strong>
          第 {step + 1} / {run.ids.length} 题
        </strong>
        <Progress value={(100 * step) / run.ids.length} label="本轮已答比例" />
      </div>
      <section className="panel article">
        <QuestionHeading question={q} />
        <AnswerForm question={q} runId={runId} key={runId + q.id} />
        <p className="muted text-xs mt-5">{q.source}</p>
      </section>
    </div>
  );
}
