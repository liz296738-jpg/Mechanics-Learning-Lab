"use client";

import { useRef, useState } from "react";
import { readRating, ratingKey } from "./ratings";
import Image from "next/image";
import Link from "next/link";
import { lessonsFor } from "./related";
import { BookOpen, ChevronLeft, ChevronRight, Eye, EyeOff, X, ZoomIn, ZoomOut } from "lucide-react";
import { useModal } from "@/components/use-modal";
import { Rich } from "@/components/markdown";
import { paperLabel, type Occurrence } from "../analysis/model";
import { LinkLabel } from "@/components/ui";
import type { Preview } from "./schema";
import { usePreview } from "./use-preview";
import styles from "./reader.module.css";

function Illustration({ src, label }: { src: string; label: string }) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className={styles.image}>
      <button
        type="button"
        onClick={() => setZoom(!zoom)}
        aria-pressed={zoom}
        aria-label={(zoom ? "缩小" : "放大") + label}
      >
        <Image src={src} alt={label} width={900} height={460} unoptimized />
        <span>{zoom ? <ZoomOut size={16} /> : <ZoomIn size={16} />}</span>
      </button>
    </div>
  );
}

type ExamPart = { q: Occurrence; data: Preview };

export function ExamStem({ q, data }: ExamPart) {
  return (
    <>
      <Rich>
        {data.stem
          .split("\n")
          .filter(
            (line) =>
              !line.startsWith("【原卷说明】") || !q.note.includes(line.slice("【原卷说明】".length)),
          )
          .join("\n\n")}
      </Rich>
      {data.figure && (
        <Illustration
          src={data.figure}
          label={q.kind === "选择" && !data.options.length ? "题图与选项" : "原卷题图"}
        />
      )}
    </>
  );
}

export function ExamExplanation({ q, data }: ExamPart) {
  return (
    <>
      <div className={styles.conclusion}>
        <h3>
          参考结论 <span>解题参考</span>
        </h3>
        <Rich>{data.answer}</Rich>
      </div>
      <h3>解题思路</h3>
      {data.steps.map((step, i) => (
        <div className={styles.step} key={i}>
          {data.steps.length > 1 && <span>{i + 1}</span>}
          <Rich>{step}</Rich>
        </div>
      ))}
      {data.diagram && <Illustration src={data.diagram} label="解答配图" />}
      {data.diagramMissing && <p className="notice">本题暂缺解答配图。</p>}
      {data.comparison && (
        <div>
          <h3>{q.kind === "判断" ? "举例检验" : "选项辨析"}</h3>
          <Rich>{data.comparison}</Rich>
        </div>
      )}
    </>
  );
}

function Question({ q, close, supplied }: { q: Occurrence; close: () => void; supplied?: Preview }) {
  const data = usePreview(q, supplied);
  const [show, setShow] = useState(false);
  const [attempt, setAttempt] = useState("");
  const [rating, setRating] = useState(() => readRating(q));
  const [warning, setWarning] = useState(false);
  function rate(value: string) {
    setRating(value);
    try {
      localStorage.setItem(ratingKey(q), value);
    } catch {
      setWarning(true);
    }
  }
  const solution = useRef<HTMLElement>(null);
  if (data === undefined)
    return (
      <p role="status" className="p-6 muted">
        正在加载真题…
      </p>
    );
  if (!data)
    return (
      <p role="alert" className="notice m-5">
        本题未能加载，请检查网络后重新打开。
      </p>
    );
  return (
    <article className={styles.page}>
      <div className={styles.info}>
        <h3>
          {q.kind}题 · {q.number}
        </h3>
        <span className="tag">{q.points} 分</span>
        <span className={styles.source}>
          题干第 {q.page} 页{q.figurePage && " · 题图第 " + q.figurePage + " 页"}
        </span>
      </div>
      {q.paper.inferred && <p className="notice">{q.paper.note}</p>}
      {q.note && <p className="notice">{q.note}</p>}
      <ExamStem data={data} q={q} />
      {data.options.length > 0 || q.kind === "判断" ? (
        <div className={styles.options} role="group" aria-label="选择作答">
          {(data.options.length ? data.options : ["正确", "错误"]).map((option, position) => (
            <button
              key={position}
              type="button"
              aria-pressed={attempt === option}
              disabled={show}
              onClick={() => setAttempt(option)}
            >
              <Rich>{option}</Rich>
            </button>
          ))}
        </div>
      ) : (
        <label className="field">
          我的作答
          <textarea
            rows={2}
            maxLength={4000}
            value={attempt}
            readOnly={show}
            placeholder="可写下思路或在纸上作答，切题后清空"
            onChange={(e) => setAttempt(e.target.value)}
          />
        </label>
      )}
      {rating && <p className="muted text-sm">本机自评 · {rating}</p>}
      <button
        className={"btn " + (show ? "secondary" : "")}
        aria-expanded={show}
        onClick={() => {
          setShow(!show);
          if (!show) requestAnimationFrame(() => solution.current?.scrollIntoView({ block: "start" }));
        }}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
        {show ? "收起参考解答" : "查看参考解答"}
      </button>
      {show && (
        <section ref={solution} className={styles.solution}>
          <ExamExplanation data={data} q={q} />
          <div className={styles.book}>
            <BookOpen size={17} />
            <div>
              <b>
                {q.topic} · {q.detail}
              </b>
              <p>《精编工程力学》{q.reference}</p>
              <div className="mt-2 actions">
                {lessonsFor(q).map((t) => (
                  <Link
                    key={t.id}
                    href={"/topics/" + t.id}
                    onClick={close}
                    className="text-link"
                    prefetch={false}
                  >
                    <LinkLabel>{t.title}</LinkLabel>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="actions" role="group" aria-label="核对后自评">
            <span className="text-sm">核对后自评</span>
            {["再练一次", "已掌握"].map((value) => (
              <button
                key={value}
                className="btn secondary"
                aria-pressed={rating === value}
                onClick={() => rate(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <small>
            {warning ? "本机存储不可用，自评仅本页有效。" : "只在本机保存自评，不计入客观正确率。"}
          </small>
        </section>
      )}
    </article>
  );
}

type ReaderProps = { rows: Occurrence[]; start: number; close: () => void; volume?: Preview[] };

export function ExamReader({ rows, start, close, volume }: ReaderProps) {
  const dialog = useModal();
  const [index, setIndex] = useState(start);
  const q = rows[index];
  return (
    <dialog
      className={styles.reader}
      ref={dialog}
      aria-label="真题与详解"
      onCancel={(e) => {
        e.stopPropagation();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className={styles.layout}>
        <header>
          <div>
            <h2>
              {paperLabel(q.paper)} · {q.paper.code} {q.paper.title.replace(/ [AB] 卷$/, "")}
            </h2>
            <small>真题自练 · 分步解析</small>
          </div>
          <button className="icon-btn" aria-label="关闭真题自练" onClick={close}>
            <X size={21} />
          </button>
        </header>
        <Question
          key={q.paper.id + "-" + q.ordinal}
          q={q}
          close={close}
          supplied={volume?.[q.ordinal - 1]}
        />
        <footer>
          <button className="btn secondary" disabled={!index} onClick={() => setIndex(index - 1)}>
            <ChevronLeft size={17} />
            上一题
          </button>
          <label>
            <span>
              {index + 1} / {rows.length}
            </span>
            <select
              aria-label="跳转题号"
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
            >
              {rows.map((row, i) => (
                <option key={row.paper.id + "-" + row.ordinal} value={i}>
                  {paperLabel(row.paper)} · {row.kind} {row.number}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn secondary"
            disabled={index === rows.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            下一题
            <ChevronRight size={17} />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
