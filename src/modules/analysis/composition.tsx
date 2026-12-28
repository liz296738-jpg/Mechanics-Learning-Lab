import { useState } from "react";
import { ChartNoAxesCombined, ChartPie, ChevronRight } from "lucide-react";
import { distribution, palette, percent, type Sample, type Basis } from "./model";
import styles from "./analysis.module.css";

type Shares = ReturnType<typeof distribution>["shares"];

function Ring({
  shares,
  focus,
  total,
  unit,
}: {
  shares: Shares;
  focus?: string;
  total: number;
  unit: string;
}) {
  const active = shares.find((s) => s.kind === focus);
  return (
    <div className={styles.ring} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        {shares.map((s, i) => {
          const start = shares.slice(0, i).reduce((sum, x) => sum + x.ratio, 0) * 100;
          const portion = Math.max(0.05, s.ratio * 100 - (shares.length > 1 ? 0.55 : 0));
          return (
            <circle
              key={s.kind}
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke={palette[s.kind]}
              strokeWidth={focus === s.kind ? "17" : "14"}
              pathLength="100"
              strokeDasharray={portion + " " + (100 - portion)}
              transform="rotate(-90 60 60)"
              strokeDashoffset={-start}
              opacity={active && s.kind !== focus ? 0.3 : 1}
            />
          );
        })}
      </svg>
      <div>
        <strong>{active ? active.label : total}</strong>
        <small>{active ? active.kind + "题" : unit === "分" ? "总分值" : "总题数"}</small>
      </div>
    </div>
  );
}

export function Composition({
  sample,
  basis,
  setBasis,
  openYear,
}: {
  sample: Sample;
  basis: Basis;
  setBasis: (b: Basis) => void;
  openYear: (year: number) => void;
}) {
  const [pin, setPin] = useState("");
  const [hover, setHover] = useState("");
  const { total, shares } = distribution(sample.items, basis);
  const focus = shares.find((s) => s.kind === (hover || pin))?.kind;
  const unit = basis === "score" ? "分" : "题";
  const top = shares.find((s) => s.kind === focus) ?? [...shares].sort((a, b) => b.value - a.value)[0];
  const other = distribution(sample.items, basis === "score" ? "count" : "score").shares.find(
    (s) => s.kind === top.kind,
  )!;
  return (
    <div className={styles.charts}>
      <section className={"panel " + styles.chart}>
        <div className={styles.titleLine}>
          <h2>
            <ChartPie />
            题型占比
          </h2>
          <div className={styles.segment}>
            <button aria-pressed={basis === "score"} onClick={() => setBasis("score")}>
              按分值
            </button>
            <button aria-pressed={basis === "count"} onClick={() => setBasis("count")}>
              按题数
            </button>
          </div>
        </div>
        <div className={styles.donutRow}>
          <Ring shares={shares} total={total} focus={focus} unit={unit} />
          <div className={styles.legend}>
            {shares.map((s) => (
              <button
                key={s.kind}
                aria-pressed={pin === s.kind}
                onClick={() => setPin(pin === s.kind ? "" : s.kind)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHover(s.kind);
                }}
                onPointerLeave={() => setHover("")}
              >
                <i style={{ background: palette[s.kind] }} />
                {s.kind}题{" "}
                <span>
                  {s.value} {unit}
                </span>
                <strong>{s.label}</strong>
              </button>
            ))}
          </div>
        </div>
        <p className={styles.insight}>
          {top.kind}题占{basis === "score" ? "卷面分值" : "总题数"} <b>{top.label}</b>，占
          {basis === "score" ? "总题数" : "卷面分值"} {other.label}。
        </p>
      </section>
      <section className={"panel " + styles.chart}>
        <div className={styles.titleLine}>
          <h2>
            <ChartNoAxesCombined />
            历年题型分布
          </h2>
          <span>{focus ? focus + "题占比" : basis === "score" ? "分值占比" : "题数占比"}</span>
        </div>
        <div className={styles.bars}>
          {sample.years.map((year) => {
            const rows = sample.items.filter((q) => q.paper.year === year);
            const group = distribution(rows, basis);
            const hit = group.shares.find((s) => s.kind === focus);
            const summary = group.shares
              .map((s) => s.kind + "题 " + s.value + unit + "（" + s.label + "）")
              .join("，");
            return (
              <button
                key={year}
                title={summary}
                onClick={() => openYear(year)}
                aria-label={year + " 年考点明细，" + summary}
              >
                <strong>{year}</strong>
                <span className={styles.bar} aria-hidden="true">
                  {group.shares.map((s) => (
                    <i
                      key={s.kind}
                      style={{
                        background: palette[s.kind],
                        width: s.ratio * 100 + "%",
                        opacity: focus && s.kind !== focus ? 0.23 : 1,
                      }}
                    >
                      {s.ratio > 0.35 && (focus === s.kind || !focus) ? s.label : ""}
                    </i>
                  ))}
                </span>
                <span>{focus ? percent(hit?.value ?? 0, group.total) : group.total + " " + unit}</span>
                <ChevronRight size={15} />
              </button>
            );
          })}
        </div>
        <p className={styles.note}>选择题型可对比各年占比，点击年份查看每道题考了什么。</p>
      </section>
    </div>
  );
}
