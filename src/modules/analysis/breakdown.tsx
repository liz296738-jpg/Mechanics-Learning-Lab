import { useState, type ReactNode } from "react";
import { useModal } from "@/components/use-modal";
import { ExamReader } from "../exams/reader";
import { usePreviewAvailable } from "../exams/use-preview";
import { X, FileText } from "lucide-react";
import Link from "next/link";
import { revisionTerms } from "./revision";
import { distribution, paperLabel, palette, points, type Occurrence, type Sample } from "./model";
import styles from "./analysis.module.css";

export type Detail = { year: number; paperId?: string } | { topic: string; rows: Occurrence[] };

function Popup({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useModal();
  return (
    <dialog
      className={styles.dialog}
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className={styles.popupHeader}>
          <h2>{title}</h2>
          <button className="icon-btn" onClick={close} aria-label="关闭">
            <X size={20} />
          </button>
        </div>
        <div className={styles.popupBody}>{children}</div>
      </div>
    </dialog>
  );
}

export function Method({ close }: { close: () => void }) {
  return (
    <Popup title="统计口径与资料来源" close={close}>
      <div className={styles.method}>
        <h3>哪些题目参与统计？</h3>
        <p>
          数据来自《历年真题逐题详解》的题目索引和详解索引，按卷次与原题号匹配题面和解析，逐卷对照试卷清单核对题数和总分。页码指汇编扫描页，题图跨页时另列。历史频率仅供复习参考，不能用于预测下一次考试。
        </p>
        <h3>如何理解“近 5 年”？</h3>
        <p>
          从当前科目已收录的最近一个考试年份往前取 5 个有记录的年份。缺卷的年份不计入分母。部分年份有
          A、B 两卷，另有年份只收录一卷。
        </p>
        <h3>题型占比</h3>
        <p>
          按分值时，某题型总分除以所选试卷总分。按题数时，该题型题数除以总题数。每道填空题按题号计一次，不按空格数计。年度分布合并同年各卷。百分比四舍五入至一位小数。
        </p>
        <h3>考点频率</h3>
        <p>
          每题只计一个主考点。详解未拆分主次的五题沿用原考法表的主分类，细分考法展示详解原文。按年份时用出现过该考点的年份数除以所选年份数。按试卷时用出现过该考点的卷数除以所选卷数。
        </p>
        <p>
          选择某一题型时，分母仍是所选范围内的全部年份或试卷。保留索引原有标签，例如“弯曲强度”和“弯曲应力”分开统计。同卷可考多个知识点，频率之和不必等于
          100%。
        </p>
        <p className="notice">
          这里展示历史样本中的实际出现频率。样本有缺失，考试范围也可能调整，请勿据此推断下一年必考内容。
        </p>
      </div>
    </Popup>
  );
}

export function Breakdown({
  sample,
  detail,
  close,
}: {
  sample: Sample;
  detail: Detail;
  close: () => void;
}) {
  const annual = "year" in detail;
  const [year, setYear] = useState(annual ? detail.year : 0);
  const [paperId, setPaper] = useState(annual ? (detail.paperId ?? "") : "");
  const [kind, setKind] = useState("");
  const [reader, setReader] = useState<number | null>(null);
  const available = usePreviewAvailable();
  const options = sample.papers.filter((p) => p.year === year);
  const rows = annual
    ? sample.items.filter((q) => q.paper.year === year && (!paperId || q.paper.id === paperId))
    : detail.rows;
  const papers = [...new Set(rows.map((q) => q.paper))];
  const visible = kind ? rows.filter((q) => q.kind === kind) : rows;
  const summary = distribution(rows, "score");
  return (
    <Popup title={annual ? "年度考点明细" : detail.topic + " · 考查明细"} close={close}>
      {annual && (
        <div className={styles.popupFilters}>
          <select
            aria-label="查看年份"
            value={year}
            onChange={(e) => {
              setYear(Number(e.target.value));
              setKind("");
              setPaper("");
            }}
          >
            {[...sample.years].reverse().map((y) => (
              <option key={y} value={y}>
                {y} 年
              </option>
            ))}
          </select>
          {options.length > 1 && (
            <select
              aria-label="选择试卷"
              value={paperId}
              onChange={(e) => {
                setPaper(e.target.value);
                setKind("");
              }}
            >
              <option value="">全部试卷</option>
              {options.map((p) => (
                <option key={p.id} value={p.id}>
                  {paperLabel(p)}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
      <p className={styles.lead}>
        {papers.length} 份试卷 · {rows.length} 道题 · 合计 {summary.total} 分
      </p>
      {available && <p className={styles.note}>点击题号练习真题、查看题图和参考解答。</p>}
      {!annual && revisionTerms[detail.topic] && (
        <Link
          className="text-link mt-2"
          href={"/formulas?q=" + encodeURIComponent(revisionTerms[detail.topic])}
        >
          复习相关公式 · {revisionTerms[detail.topic]} ↗
        </Link>
      )}
      <div className={styles.pills}>
        <button aria-pressed={!kind} onClick={() => setKind("")}>
          全部
        </button>
        {summary.shares.map((s) => (
          <button
            key={s.kind}
            aria-pressed={kind === s.kind}
            onClick={() => setKind(s.kind === kind ? "" : s.kind)}
          >
            <i style={{ background: palette[s.kind] }} />
            {s.kind}题 · {s.value} 分 · {s.label}
          </button>
        ))}
      </div>
      {papers.map((p) => {
        const matches = visible.filter((q) => q.paper === p);
        if (!matches.length) return null;
        return (
          <section key={p.id} className={styles.paper}>
            <h3>
              <FileText size={16} />
              {paperLabel(p)} · {p.code}
              <span>
                {matches.length} 题 / {points(matches)} 分
              </span>
            </h3>
            {p.inferred && <p className="notice">{p.note}</p>}
            <table>
              <thead>
                <tr>
                  <th>卷面题号</th>
                  <th>主考点</th>
                  <th>细分考法</th>
                  <th>分值</th>
                  <th>扫描页</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((q) => (
                  <tr key={q.kind + q.number}>
                    <td>
                      {available ? (
                        <button
                          className={styles.openItem}
                          onClick={() => setReader(visible.indexOf(q))}
                        >
                          {q.kind} {q.number} ↗
                        </button>
                      ) : (
                        <>
                          {q.kind} {q.number}
                        </>
                      )}
                    </td>
                    <td>{q.topic}</td>
                    <td>
                      {q.detail}
                      {q.note && (
                        <details className={styles.correction}>
                          <summary>原卷说明</summary>
                          {q.note}
                        </details>
                      )}
                    </td>
                    <td>{q.points}</td>
                    <td>
                      {q.page}
                      {q.figurePage && q.figurePage !== q.page && (
                        <small className="block">图 {q.figurePage}</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      <p className={styles.note}>扫描页为题干起始页。题图在另一页时，单独标注图页。</p>
      {reader !== null && <ExamReader rows={visible} start={reader} close={() => setReader(null)} />}
    </Popup>
  );
}
