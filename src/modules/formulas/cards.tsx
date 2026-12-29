import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { Rich } from "@/components/markdown";
import type { FormulaCard } from "./catalog";
import { assess, currentIndex, navigate, type Move, type Recall } from "./deck";
import styles from "./deck.module.css";

function Source({ card }: { card: FormulaCard }) {
  return <small className="muted">讲义第 {card.pages} 页</small>;
}

function Explanation({ card }: { card: FormulaCard }) {
  const area = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const display = area.current?.querySelector<HTMLElement>(".katex-display");
    if (!display) return;
    const observer = new ResizeObserver(() => {
      const overflows = display.scrollWidth > display.clientWidth + 1;
      display.tabIndex = overflows ? 0 : -1;
      setScrollable(overflows);
    });
    observer.observe(display);
    return () => observer.disconnect();
  }, [card.id]);
  return (
    <>
      <div className="formula" ref={area}>
        <Rich>{card.formula}</Rich>
        {scrollable && <p className="muted mt-2 text-center text-xs">左右滑动查看完整公式</p>}
      </div>
      <div className={styles.notes}>
        <strong>
          <BookOpen size={16} />
          适用条件
        </strong>
        <Rich>{card.condition}</Rich>
        <strong>
          <Lightbulb size={16} />
          易错提示
        </strong>
        <Rich>{card.hint}</Rich>
      </div>
    </>
  );
}

export function Flashcard({
  cards,
  recall,
  save,
}: {
  cards: FormulaCard[];
  recall: Recall;
  save: (state: Recall) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const index = currentIndex(cards, recall.current);
  const card = cards[index];
  const mark = recall.ratings[card.id];
  const single = cards.length === 1;

  function advance(state: Recall) {
    setRevealed(false);
    save(state);
  }
  function move(direction: Move) {
    advance({ ...recall, current: navigate(cards, card.id, direction, Math.random()) });
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.isComposing ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.shiftKey ||
        !(e.target instanceof HTMLElement) ||
        e.target.closest("dialog, input, textarea, select, [contenteditable], nav, .katex-display")
      )
        return;
      if (e.code === "Space" && !e.target.closest("button, a")) {
        e.preventDefault();
        setRevealed((value) => !value);
      } else if (!single && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const direction = e.key === "ArrowLeft" ? "prev" : "next";
        save({ ...recall, current: navigate(cards, card.id, direction) });
        setRevealed(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card.id, cards, recall, save, single]);

  return (
    <>
      <article className={`panel ${styles.card} ${revealed ? "" : styles.front}`}>
        <div className={styles.row}>
          <span className="tag">{card.chapter}</span>
          <span className={styles.index}>
            {mark && <span>{mark === "known" ? "已记住" : "待复习"}</span>}
            <b>{index + 1}</b> / {cards.length}
          </span>
        </div>
        <div aria-live="polite" className={revealed ? styles.back : styles.prompt}>
          <h2>{card.title}</h2>
          {revealed ? <Explanation card={card} /> : <Rich>{card.prompt}</Rich>}
        </div>
        <div className={styles.controls}>
          {revealed ? (
            <>
              <button className="btn secondary" onClick={() => advance(assess(cards, recall, "review"))}>
                <RotateCcw size={17} />
                再复习
              </button>
              <button className="btn" onClick={() => advance(assess(cards, recall, "known"))}>
                <Check size={18} />
                记住了
              </button>
            </>
          ) : (
            <button className="btn" onClick={() => setRevealed(true)}>
              <RefreshCw size={16} />
              查看公式
            </button>
          )}
        </div>
        <div className={styles.source}>
          <Source card={card} />
          {revealed && (
            <button className="text-link" onClick={() => setRevealed(false)}>
              返回问题
            </button>
          )}
        </div>
      </article>
      <div className={styles.paging}>
        <button className="btn secondary" disabled={single} onClick={() => move("prev")}>
          <ArrowLeft size={17} />
          上一张
        </button>
        <button className="text-link" disabled={single} onClick={() => move("random")}>
          <Shuffle size={17} />
          随机一张
        </button>
        <button className="btn secondary" disabled={single} onClick={() => move("next")}>
          下一张
          <ArrowRight size={17} />
        </button>
      </div>
      <p className={styles.keys}>空格键翻面　·　← → 切换卡片</p>
    </>
  );
}

export function Lookup({ cards, practice }: { cards: FormulaCard[]; practice: (id: string) => void }) {
  const [limit, setLimit] = useState(12);
  return (
    <div className="stack">
      <small className="muted" role="status">
        找到 {cards.length} 张公式卡
      </small>
      {cards.slice(0, limit).map((card) => (
        <article key={card.id} className="panel item">
          <div className={styles.row}>
            <div>
              <small className="accent">{card.chapter}</small>
              <h2>{card.title}</h2>
            </div>
            <button className="btn secondary" onClick={() => practice(card.id)}>
              背这张
            </button>
          </div>
          <Explanation card={card} />
          <div className="mt-3">
            <Source card={card} />
          </div>
        </article>
      ))}
      {cards.length > limit && (
        <button className="btn secondary" onClick={() => setLimit(limit + 12)}>
          加载更多公式
        </button>
      )}
    </div>
  );
}
