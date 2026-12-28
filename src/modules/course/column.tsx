"use client";

import { useState } from "react";
import styles from "./models.module.css";

export function ColumnModel() {
  const [order, setOrder] = useState(1);
  const curve = Array.from(
    { length: 101 },
    (_, i) =>
      (i === 0 ? "M" : "L") +
      (98 + 3.44 * i).toFixed(2) +
      " " +
      (102 - 51 * Math.sin((order * Math.PI * i) / 100)).toFixed(2),
  ).join(" ");
  return (
    <figure className={styles.model} data-drawing="概念图">
      <div className={styles.controls} role="group" aria-label="屈曲模态">
        {[1, 2].map((n) => (
          <button type="button" key={n} aria-pressed={order === n} onClick={() => setOrder(n)}>
            {n === 1 ? "一阶屈曲" : "二阶屈曲"}
          </button>
        ))}
      </div>
      <div className={"diagram " + styles.board}>
        <svg
          className={styles.column}
          viewBox="0 0 540 225"
          role="img"
          aria-label={
            order === 1
              ? "两铰端轴向受压，第一阶为半个正弦波，跨中侧移最大"
              : "两端铰支，第二阶形状有两个反向半波，跨中侧移为零"
          }
        >
          <g stroke="#214654" fill="none" strokeWidth="2">
            <path d="M98 102H442" strokeDasharray="9 5" opacity=".65" />
            <path d={curve} stroke="#087f73" strokeWidth="5" />
            {[98, 442].map((x) => (
              <g key={x} transform={"translate(" + x + " 102)"}>
                <path d="M0 0L-14 24H14Z" fill="#d8f2ec" />
                <circle r="5" fill="white" />
                {x === 442 ? (
                  <>
                    <circle cx="-8" cy="28" r="4" />
                    <circle cx="8" cy="28" r="4" />
                    <path d="M-22 33H22" />
                  </>
                ) : (
                  <path d="M-22 24H22M-15 24l-6 7M-5 24l-6 7M5 24l-6 7M15 24l-6 7" />
                )}
                <path d="M0 42V96" strokeWidth="1.2" />
              </g>
            ))}
            <path d="M12 102H84M528 102H456" strokeWidth="4" stroke="#df7c39" />
            <path d="M92 102l-17 -6v12ZM448 102l17 -6v12Z" stroke="none" fill="#df7c39" />
            <path d="M99 187H248M292 187H441" strokeWidth="1.4" />
            <path d="M98 187l14 -4v8ZM442 187l-14 -4v8Z" fill="#214654" stroke="none" />
          </g>
          <g
            fontFamily="Georgia,serif"
            fontStyle="italic"
            fontSize="24"
            fill="#214654"
            textAnchor="middle"
          >
            <text x="270" y="195">
              L
            </text>
            <text x="38" y="90" fill="#df7c39">
              P
            </text>
            <text x="502" y="90" fill="#df7c39">
              P
            </text>
            <text x="98" y="85">
              A
            </text>
            <text x="442" y="85">
              B
            </text>
            <text x={order === 1 ? 270 : 184} y="34" fill="#087f73">
              v(x)
            </text>
          </g>
          {order === 2 && <circle cx="270" cy="102" r="5" fill="#214654" />}
        </svg>
      </div>
      <figcaption aria-live="polite">
        <strong>{order === 1 ? "一阶只有一个半波。" : "二阶有两个反向半波。"}</strong>
        {order === 1
          ? "两端不能侧移，但可以转动。跨中侧移最大，这一阶决定临界压力。"
          : "跨中出现一个侧移为零的节点。对应的屈曲载荷为一阶的 4 倍。"}
        虚线为原轴线，侧移已放大。
      </figcaption>
    </figure>
  );
}
