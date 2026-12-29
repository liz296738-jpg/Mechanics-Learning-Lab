"use client";

import Link from "next/link";
import { recallPath } from "../content/recall2027";
import { Fragment, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarRange, CircleHelp, Info } from "lucide-react";
import { LinkLabel } from "@/components/ui";
import { catalog } from "../content";
import { archive } from "./archive";
import { groupPapers, yearsOf, windowYears, type Basis, type Occurrence } from "./model";
import { Composition } from "./composition";
import { TopicMatrix } from "./topic-matrix";
import { Breakdown, Method, type Detail } from "./breakdown";
import styles from "./analysis.module.css";

const codes = [...new Set(archive.map((p) => p.code))];
const presets = [
  ["last3", "近 3 年"],
  ["last5", "近 5 年"],
  ["all", "全部年份"],
];

export function Analysis() {
  const paper = useSearchParams().get("paper");
  const initial = archive.find((p) => p.id === paper);
  return <Report key={initial?.id ?? "all"} initial={initial?.id} />;
}

function Report({ initial }: { initial?: string }) {
  const target = archive.find((p) => p.id === initial);
  const [code, setCode] = useState(target?.code ?? catalog.subject.code);
  const [range, setRange] = useState(target || code !== catalog.subject.code ? "all" : "last5");
  const [basis, setBasis] = useState<Basis>("score");
  const [omit, setOmit] = useState(false);
  const [method, setMethod] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(
    target ? { year: target.year, paperId: target.id } : null,
  );
  const pool = archive.filter((p) => p.code === code);
  const all = yearsOf(pool);
  const years = windowYears(all, range);
  const subset = pool.filter((p) => years.includes(p.year));
  const inferred = subset.filter((p) => p.inferred);
  const sample = groupPapers(subset.filter((p) => !omit || !p.inferred));
  const period = years.length > 1 ? years[0] + "–" + years.at(-1) : years[0];
  const onTopic = (topic: string, rows: Occurrence[]) => setDetail({ topic, rows });
  return (
    <div className={styles.root}>
      <div className={styles.heading}>
        <div>
          <h1>考情分析</h1>
          <p>
            {catalog.school.name} · {catalog.course.name}　<span>统计样本截至 {all.at(-1)} 年</span>
          </p>
        </div>
        <div className={styles.filters}>
          <select
            aria-label="考试科目"
            value={code}
            onChange={(e) => {
              const value = e.target.value;
              setCode(value);
              setOmit(false);
              setRange(value === catalog.subject.code ? "last5" : "all");
            }}
          >
            {codes.map((c) => (
              <option key={c} value={c}>
                {c} {c === catalog.subject.code ? catalog.course.name : "历史对照"}
              </option>
            ))}
          </select>
          <div className={styles.segment}>
            {presets
              .filter(([key]) => key === "all" || all.length > Number(key.slice(-1)))
              .map(([key, label]) => (
                <button key={key} aria-pressed={range === key} onClick={() => setRange(key)}>
                  {label}
                </button>
              ))}
          </div>
          <select
            aria-label="单独查看某年"
            value={years.length === 1 && range !== "all" ? range : ""}
            onChange={(e) => setRange(e.target.value || "all")}
          >
            <option value="">按年查看</option>
            {[...all].reverse().map((year) => (
              <option value={year} key={year}>
                {year} 年
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className={styles.scope}>
        <div>
          <CalendarRange size={17} />
          <strong>{period} 年</strong>
          <span>{sample.papers.length} 份试卷</span>
          <span>{sample.items.length} 道题</span>
          <span>{sample.total} 分</span>
        </div>
        <button className="text-link" onClick={() => setMethod(true)}>
          <CircleHelp size={16} />
          统计口径
        </button>
      </div>
      {code === catalog.subject.code && (
        <div className="text-sm muted">
          <Link className="text-link" href={recallPath}>
            <LinkLabel>2027 年回忆重构卷</LinkLabel>
          </Link>
          {"　"}填空 3 题、选择 4 题、计算 5 题，单独练习，不计入考情统计。
        </div>
      )}
      {!!inferred.length && (
        <label className={styles.alert}>
          <Info size={16} />
          {inferred.map((p) => p.year + " " + p.section + " 卷").join("、")}年份据索引推定。
          <span>
            <input type="checkbox" checked={omit} onChange={(e) => setOmit(e.target.checked)} /> 排除此卷
          </span>
        </label>
      )}
      {sample.items.length ? (
        <Fragment key={[code, range, omit].join("-")}>
          <Composition
            sample={sample}
            basis={basis}
            setBasis={setBasis}
            openYear={(year) => setDetail({ year })}
          />
          <TopicMatrix sample={sample} onTopic={onTopic} />
        </Fragment>
      ) : (
        <p className="panel item">当前范围内没有可统计的试卷。</p>
      )}
      <p className={styles.source}>
        数据来自《历年真题逐题详解》的题目索引与详解索引，仅统计已收录的试卷。
      </p>
      {method && <Method close={() => setMethod(false)} />}
      {detail && <Breakdown sample={sample} detail={detail} close={() => setDetail(null)} />}
    </div>
  );
}
