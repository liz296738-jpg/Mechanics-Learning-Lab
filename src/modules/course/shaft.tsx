"use client";

import { useId, useState } from "react";
import styles from "./models.module.css";

const ink = "#214654";
const torque = "#087f73";
const load = "#df7c39";
const points = {
  A: [50, 20],
  B: [50, 80],
  C: [80, 50],
  O: [50, 50],
} as const;
type Point = keyof typeof points;

function Shaft({ bending, point }: { bending: boolean; point: Point }) {
  const id = useId();
  const [x, y] = points[point];
  // Orthographic projection. End radius 50, foreshortened horizontal radius 22.
  return (
    <svg
      className={styles.shaft}
      viewBox="0 0 440 250"
      role="img"
      aria-label={
        bending
          ? "圆轴两端受相反的弯矩 M 和扭矩 T，弯曲平面内上缘 A 和下缘 B 是危险点"
          : "圆轴两端沿轴线拉伸，同时绕轴线扭转，整个外圆周是危险位置"
      }
    >
      <defs>
        <linearGradient id={id + "metal"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#abdfd5" />
          <stop offset="23%" stopColor="#e7faf7" />
          <stop offset="55%" stopColor="#d8f2ec" />
          <stop offset="88%" stopColor="#99d3cb" />
          <stop offset="100%" stopColor="#86c3ba" />
        </linearGradient>
        {[load, torque].map((color, i) => (
          <marker
            key={color}
            id={id + i}
            viewBox="0 0 12 10"
            refX="10"
            refY="5"
            markerWidth="5"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M0 0L12 5L0 10L2.4 5Z" fill={color} />
          </marker>
        ))}
      </defs>
      <g
        transform="rotate(-12 220 125)"
        stroke={ink}
        strokeWidth="2.2"
        fill="none"
        strokeLinejoin="round"
      >
        <g stroke={torque} strokeWidth="2.5" strokeDasharray="5 4">
          <path d="M152 57A32 68 0 0 1 152 193M287 57A32 68 0 0 1 287 193" />
        </g>
        <path d="M110 75H330V175H110A22 50 0 0 1 110 75Z" fill={"url(#" + id + "metal)"} />
        <path d="M110 75A22 50 0 0 1 110 175" strokeDasharray="5 5" strokeWidth="1.3" />
        <ellipse cx="330" cy="125" rx="22" ry="50" fill="#b0e2d8" />
        <path d="M67 125H374" strokeDasharray="19 4 3 4" strokeWidth="1.3" />
        <g stroke={torque} strokeWidth="3.5" markerEnd={"url(#" + id + "1)"}>
          <path d="M152 193A32 68 0 0 1 152 57" />
          <path d="M287 57A32 68 0 0 0 287 193" />
        </g>
        <g stroke={load} strokeWidth="3.8" markerEnd={"url(#" + id + "0)"}>
          {bending ? (
            <>
              <path d="M77 164A43 43 0 1 1 77 86" />
              <path d="M363 164A43 43 0 1 0 363 86" />
            </>
          ) : (
            <>
              <path d="M110 125H14" />
              <path d="M330 125H426" />
            </>
          )}
        </g>
        {bending ? (
          <path d="M330 75V175" strokeWidth="1.2" strokeDasharray="4 4" />
        ) : (
          <ellipse cx="330" cy="125" rx="22" ry="50" stroke={load} strokeWidth="3" />
        )}
        <g stroke="white" strokeWidth="1.7" fill={load}>
          <circle cx="330" cy="75" r="5" />
          <circle cx="330" cy="175" r="5" />
        </g>
        <circle
          cx={330 + ((x - 50) * 22) / 30}
          cy={125 + ((y - 50) * 50) / 30}
          r="6.5"
          fill={ink}
          stroke="white"
          strokeWidth="2"
        />
        <g stroke="none" fontFamily="Georgia,serif" fontStyle="italic" fontSize="23">
          <text x="125" y="45" fill={torque}>
            T
          </text>
          <text x="269" y="223" fill={torque}>
            T
          </text>
          <text x={bending ? 36 : 32} y={bending ? 73 : 113} fill={load}>
            {bending ? "M" : "F"}
          </text>
          <text x={bending ? 385 : 390} y={bending ? 73 : 113} fill={load}>
            {bending ? "M" : "F"}
          </text>
          <text x="323" y="61" fill={ink}>
            A
          </text>
          <text x="324" y="200" fill={ink}>
            B
          </text>
        </g>
      </g>
    </svg>
  );
}

function Section({
  bending,
  point,
  select,
}: {
  bending: boolean;
  point: Point;
  select: (p: Point) => void;
}) {
  const id = useId();
  return (
    <div className={styles.section} role="group" aria-label="端面选点">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#78c7bc" />
            <stop offset="50%" stopColor="#f7fafb" />
            <stop offset="100%" stopColor="#ffcd9e" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r="60"
          stroke={ink}
          strokeWidth="1.8"
          fill={bending ? "url(#" + id + ")" : "#d8f2ec"}
        />
        <path d="M100 26V174M28 100H172" stroke={ink} strokeDasharray="8 3 2 3" strokeWidth="1.2" />
        {bending ? (
          <g fill={ink} fontSize="13">
            <text x="55" y="89">
              中性轴
            </text>
            <text x="125" y="65">
              压
            </text>
            <text x="125" y="145">
              拉
            </text>
          </g>
        ) : (
          <circle cx="100" cy="100" r="60" stroke={load} strokeWidth="3" fill="none" />
        )}
      </svg>
      {(Object.keys(points) as Point[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-label={"查看截面 " + key + " 点"}
          aria-pressed={key === point}
          onClick={() => select(key)}
          className={styles.point}
          data-hot={key === "A" || key === "B" || (!bending && key === "C")}
          style={{ left: points[key][0] + "%", top: points[key][1] + "%" }}
        >
          {key}
        </button>
      ))}
    </div>
  );
}

function reading(point: Point, bending: boolean) {
  if (point === "O")
    return bending
      ? "轴心在中性轴上，弯曲正应力和扭转切应力都为零。"
      : "轴心有拉应力，但扭转切应力为零。";
  if (!bending) return "拉应力与轴心相同，扭转切应力的大小随半径增大，在这里达到最大。";
  if (point === "C") return "位于中性轴上，弯曲正应力为零。虽然扭转切应力最大，仍没有 A、B 两点危险。";
  return (
    (point === "A" ? "上缘受压" : "下缘受拉") + "，弯曲正应力的绝对值和扭转切应力的绝对值都达到最大。"
  );
}

export function ShaftModel() {
  const [bending, change] = useState(false);
  const [point, select] = useState<Point>("A");
  return (
    <figure className={styles.model} data-drawing="概念图">
      <div className={styles.controls} role="group" aria-label="切换圆轴受力">
        {["拉扭组合", "弯扭组合"].map((text, i) => (
          <button
            type="button"
            key={text}
            aria-pressed={bending === Boolean(i)}
            onClick={() => change(Boolean(i))}
          >
            {text}
          </button>
        ))}
      </div>
      <div className={"diagram " + styles.board}>
        <div className={styles.views}>
          <div>
            <Shaft bending={bending} point={point} />
            <div className={styles.legend}>
              <span>{bending ? "弯矩 M" : "轴向拉力 F"}</span>
              <span>扭矩 T</span>
            </div>
          </div>
          <div>
            <Section bending={bending} point={point} select={select} />
            <div className={styles.legend}>端面正视 · 点击选点</div>
          </div>
        </div>
      </div>
      <figcaption aria-live="polite">
        <strong>{bending ? "弯扭时，重点看 A、B 两点。" : "拉扭时，整圈外缘都要看。"}</strong>
        {bending
          ? "两端的力偶使轴弯曲，同时扭矩使它绕自身轴线扭转。"
          : "沿轴线向两端拉，同时绕这条轴线拧，这就是拉扭。"}
        <div>
          <b>{point} 点</b>　{reading(point, bending)}
        </div>
      </figcaption>
    </figure>
  );
}
