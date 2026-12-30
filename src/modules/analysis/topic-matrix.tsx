import { countItems } from "./model";
import { useState } from "react";
import { ChevronDown, ChevronRight, Grid2X2, Search } from "lucide-react";
import { kinds, topicRows, type FrequencyBasis, type Occurrence, type Sample } from "./model";
import styles from "./analysis.module.css";

export function TopicMatrix({
  sample,
  onTopic,
}: {
  sample: Sample;
  onTopic: (topic: string, rows: Occurrence[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [sort, setSort] = useState("frequency");
  const [basis, setBasis] = useState<FrequencyBasis>("year");
  const [showAll, setShowAll] = useState(false);
  const choices = kinds.filter((k) => sample.items.some((q) => q.kind === k));
  const topics = topicRows(sample, kind, basis);
  const matches = topics.filter((t) => t.topic.includes(query.trim()));
  if (sort === "score") matches.sort((a, b) => b.score - a.score);
  if (sort === "count") matches.sort((a, b) => countItems(b.rows) - countItems(a.rows));
  const unit = basis === "year" ? "年" : "卷";
  const selected = showAll ? matches : matches.slice(0, 8);
  return (
    <section className={"panel " + styles.matrix}>
      <div className={styles.titleLine}>
        <h2>
          <Grid2X2 />
          知识点考查频率
        </h2>
        <div className={styles.segment}>
          <button aria-pressed={basis === "year"} onClick={() => setBasis("year")}>
            按年份
          </button>
          <button aria-pressed={basis === "paper"} onClick={() => setBasis("paper")}>
            按试卷
          </button>
        </div>
      </div>
      <div className={styles.matrixControls}>
        <p>
          {basis === "year"
            ? "同年多卷出现同一主考点只计 1 年。"
            : "同一主考点在每份试卷中最多计 1 次。"}
          历史频率不代表下次考试概率。
        </p>
        <div>
          <label className={styles.lookup}>
            <Search size={15} />
            <input
              type="search"
              aria-label="查找主考点"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="查找主考点"
            />
          </label>
          <select aria-label="考点题型" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">全部题型</option>
            {choices.map((k) => (
              <option key={k} value={k}>
                {k}题
              </option>
            ))}
          </select>
          <select aria-label="考点排序" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="frequency">按频率排序</option>
            <option value="score">按分值排序</option>
            <option value="count">按题数排序</option>
          </select>
        </div>
      </div>
      <div className={styles.tableBox}>
        <table className={styles.heatmap}>
          <thead>
            <tr>
              <th>主考点</th>
              {sample.years.map((y) => (
                <th key={y}>{y}</th>
              ))}
              <th>题数</th>
              <th>分值</th>
              <th>出现频率</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {selected.map((t) => (
              <tr key={t.topic} onClick={() => onTopic(t.topic, t.rows)}>
                <td>
                  <button aria-label={"查看" + t.topic + "考查明细"}>
                    {t.topic}
                    <small className={styles.mobileTotal}>
                      {countItems(t.rows)} 题 · {t.score} 分
                    </small>
                  </button>
                </td>
                {t.annual.map((a) => (
                  <td key={a.year}>
                    <span
                      data-level={Math.min(a.count, 3)}
                      title={
                        a.year + " 年 · " + t.topic + " · " + a.count + " 道题 · " + a.score + " 分"
                      }
                    >
                      {a.count || "–"}
                    </span>
                  </td>
                ))}
                <td>{countItems(t.rows)}</td>
                <td>{t.score}</td>
                <td>
                  <div className={styles.rate}>
                    <small>
                      {t.hits}/{t.base} {unit}
                    </small>
                    <b>{t.frequency}</b>
                  </div>
                </td>
                <td>
                  <ChevronRight size={15} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!matches.length && (
          <p className="muted py-7 text-center">
            未找到匹配的主考点。
            <button
              className="text-link"
              onClick={() => {
                setQuery("");
                setKind("");
              }}
            >
              清除筛选
            </button>
          </p>
        )}
      </div>
      {sample.years.length >= 5 && (
        <p className={sample.years.length > 5 ? styles.scrollHint : styles.narrowHint}>
          左右滑动查看全部年份
        </p>
      )}
      <div className={styles.key}>
        <div>
          <span data-level="0">–</span>未出现<span data-level="1">1</span>
          <span data-level="2">2</span>
          <span data-level="3">3+</span>格内为当年题数
        </div>
        {matches.length > 8 && (
          <button className="text-link" onClick={() => setShowAll(!showAll)}>
            {showAll ? "收起列表" : "查看全部 " + matches.length + " 个考点"}
            <ChevronDown size={15} style={{ transform: showAll ? "rotate(180deg)" : "" }} />
          </button>
        )}
      </div>
    </section>
  );
}
