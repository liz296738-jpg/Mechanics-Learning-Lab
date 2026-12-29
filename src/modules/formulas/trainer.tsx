"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Layers, Search } from "lucide-react";
import { Loading, PageHeading, Progress } from "@/components/ui";
import { formulaCards } from "./catalog";
import { Flashcard, Lookup } from "./cards";
import { currentIndex, selectCards, type Recall } from "./deck";
import { readRecall, recallKey, writeRecall } from "./storage";
import styles from "./deck.module.css";

const chapters = Array.from(new Set(formulaCards.map((card) => card.chapter)));

function useRecall() {
  const [state, setState] = useState<Recall | null>(null);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    let active = true;
    function load() {
      if (!active) return;
      try {
        setState(readRecall(window.localStorage));
        setWarning("");
      } catch {
        setState((previous) => previous ?? { current: null, ratings: {} });
        setWarning("无法读取本机背诵记录，已保留原数据。本次进度仅在当前页面有效。");
      }
    }
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === recallKey) load();
    }
    void Promise.resolve().then(load);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function save(next: Recall) {
    setState(next);
    if (warning) return;
    try {
      writeRecall(window.localStorage, next);
    } catch {
      setWarning("浏览器无法保存背诵进度，本次更改仅在当前页面有效。");
    }
  }
  return { state, save, warning };
}

function setMode(lookup: boolean) {
  window.history.replaceState(null, "", window.location.pathname + (lookup ? "?q=" : ""));
}

export function FormulaTrainer() {
  const query = useSearchParams().get("q");
  const { state, save, warning } = useRecall();
  const [chapter, setChapter] = useState("");
  const [reviewOnly, setReviewOnly] = useState(false);
  if (!state) return <Loading />;

  const lookup = query !== null;
  const all = selectCards(formulaCards, state, chapter, false);
  const known = all.filter((card) => state.ratings[card.id] === "known").length;
  const pending = all.filter((card) => state.ratings[card.id] === "review").length;
  const cards = selectCards(all, state, "", reviewOnly);
  const active = cards[currentIndex(cards, state.current)];

  function reset() {
    setReviewOnly(false);
    setChapter("");
  }
  return (
    <div className="reading">
      <PageHeading title="公式背诵">
        <div className={styles.tabs}>
          <button aria-pressed={!lookup} onClick={() => setMode(false)}>
            <Layers size={16} />
            卡片背诵
          </button>
          <button aria-pressed={lookup} onClick={() => setMode(true)}>
            <Search size={16} />
            公式速查
          </button>
        </div>
      </PageHeading>
      {warning && (
        <p className="notice mb-4" role="alert">
          {warning}
        </p>
      )}
      <div className={styles.filters}>
        <select aria-label="章节" value={chapter} onChange={(e) => setChapter(e.target.value)}>
          <option value="">全部章节</option>
          {chapters.map((title) => (
            <option key={title}>{title}</option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={reviewOnly}
            onChange={(e) => setReviewOnly(e.target.checked)}
          />
          只看待复习
        </label>
      </div>
      <div className={styles.summary}>
        <span>
          已记住 <b>{known}</b> / {all.length}
        </span>
        <Progress value={all.length ? (100 * known) / all.length : 0} label="已记住的公式占比" />
        <span>
          待复习 <b>{pending}</b>
        </span>
      </div>
      {!active ? (
        <section className="panel empty">
          <h2>{reviewOnly ? "当前范围没有待复习的公式" : "暂无公式卡片"}</h2>
          <p className="muted">查看公式后，选择“再复习”即可加入待复习列表。</p>
          <button className="btn secondary" onClick={reset}>
            查看全部公式
          </button>
        </section>
      ) : lookup ? (
        <Finder
          key={query}
          initial={query}
          state={state}
          chapter={chapter}
          reviewOnly={reviewOnly}
          practice={(id) => {
            save({ ...state, current: id });
            setMode(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        <Flashcard key={active.id} cards={cards} recall={state} save={save} />
      )}
    </div>
  );
}

function Finder({
  initial,
  state,
  chapter,
  reviewOnly,
  practice,
}: {
  initial: string;
  state: Recall;
  chapter: string;
  reviewOnly: boolean;
  practice: (id: string) => void;
}) {
  const [query, setQuery] = useState(initial);
  const results = selectCards(formulaCards, state, chapter, reviewOnly, query);
  return (
    <>
      <input
        type="search"
        aria-label="搜索公式"
        placeholder="搜索公式、符号、关键词或讲义页码"
        value={query}
        maxLength={150}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-4"
      />
      {results.length ? (
        <Lookup key={query + chapter + reviewOnly} cards={results} practice={practice} />
      ) : (
        <section className="panel empty">
          <h2>没有找到对应的公式</h2>
          <button className="btn secondary" onClick={() => setQuery("")}>
            清空搜索
          </button>
        </section>
      )}
    </>
  );
}
