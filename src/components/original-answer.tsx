"use client";

import { Drawing } from "./drawing";
import { Rich } from "./markdown";
import type { Original } from "./use-original";

export function OriginalAnswer({ original }: { original: Original }) {
  const { source, solutions, transcript, supplement } = original;
  return (
    <section className="original-answer" aria-label={source + "原解"}>
      <header>
        <strong>{source}原解</strong>
        <small>点击图片放大{solutions.length > 1 ? " · 共 " + solutions.length + " 张" : ""}</small>
      </header>
      {solutions.map((image) => (
        <Drawing label="解答图" key={image.src} image={image} original />
      ))}
      {transcript && (
        <details className="transcript">
          <summary>查看文字排版</summary>
          <Rich>{transcript}</Rich>
        </details>
      )}
      {supplement && (
        <aside className="notice">
          <strong>补充计算</strong>
          <Rich>{supplement}</Rich>
        </aside>
      )}
    </section>
  );
}
