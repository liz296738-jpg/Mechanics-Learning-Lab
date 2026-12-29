import test from "node:test";
import assert from "node:assert/strict";
import { columnQuestions } from "../src/modules/content/pilot/column";

// Independent checks in N and mm. Modal energy uses a unit-amplitude sine.
// The question bank stores text only, never the computed test values.
const pi = Math.PI;
const E = 200000;
const eigen = (I: number, L: number, n = 1) => (E * I * ((n * pi) / L) ** 2) / 1000;
const solution = (id: number) => {
  const q = columnQuestions[id - 1];
  assert.equal(q.id, "pilot-column-" + String(id).padStart(2, "0"));
  return q.answer.join("");
};
const marked = (id: number) =>
  Array.from(solution(id), (letter) => columnQuestions[id - 1].options[letter.charCodeAt(0) - 65]);
const numberIn = (id: number, n: number, digits = 2) => {
  const expected = n.toFixed(digits);
  assert.ok(solution(id).includes(expected), "column " + id + " missing " + expected);
};

test("01 圆杆尺寸变化与 02 两铰边界条件", () => {
  const roundI = (d: number) => (pi * d ** 4) / 64;
  const factor = eigen(roundI(20), 2000) / eigen(roundI(10), 1000);
  assert.deepEqual(marked(1), [factor + " 倍"]);
  const v = (x: number) => Math.sin(pi * x);
  const slope = (x: number) => (v(x + 1e-5) - v(x - 1e-5)) / 2e-5;
  assert.ok(Math.abs(v(0)) + Math.abs(v(1)) < 1e-10);
  assert.ok(Math.abs(slope(0)) > 3 && Math.abs(slope(1)) > 3);
  assert.equal(v(0.5), 1);
  assert.ok(Array.from({ length: 99 }, (_, i) => v((i + 1) / 100)).every((y) => y > 0 && y <= 1));
  assert.deepEqual(marked(2), [
    "杆中点的侧移绝对值最大",
    String.raw`可写成 $v=C\sin(\pi x/L)$，$C\ne 0$`,
  ]);
});

test("03 悬臂第一特征值与 04 矩形截面的弱轴", () => {
  const k = pi / 2 / 2000;
  assert.ok(marked(3)[0].includes(((k * k * E * 8e5) / 1000).toFixed(2)));
  const Iy = (30 * 60 ** 3) / 12,
    Iz = (60 * 30 ** 3) / 12;
  assert.ok(Iy > Iz);
  assert.match(
    solution(4),
    /I_y=5\.40\\times10\^5.*I_z=1\.35\\times10\^5.*绕 \$z\$ 轴弯曲，沿 \$y\$ 向侧移/,
  );
  numberIn(4, eigen(Math.min(Iy, Iz), 1800));
});

test("05 经验区间与 06 双杆节点平衡", () => {
  const area = pi * 20 ** 2;
  const lambda = 800 / Math.sqrt((pi * 20 ** 4) / 4 / area);
  assert.ok(lambda >= 50 && E * (pi / lambda) ** 2 > 200);
  numberIn(5, lambda, 0);
  const sigma = 314 - 1.14 * lambda;
  numberIn(5, sigma, 1);
  numberIn(5, (sigma * area) / 1000);
  const L = Math.hypot(1200, 1600);
  const k = (2 * 1600) / L;
  assert.equal((k * 5) / 8, 1);
  assert.ok(solution(6).includes("5P/8"));
  numberIn(6, (k * eigen(200000, L)) / 2.5);
});

test("07 逐项校核杆长与 08 绕支承点反算可移动范围", () => {
  const valid = [2200, 2300, 2400, 2500].filter((L) => {
    const stress = E * ((pi * 20) / L) ** 2;
    assert.ok(stress <= 200);
    return (stress * 1200) / 80000 >= 2;
  });
  assert.ok(marked(7)[0].includes(String(Math.max(...valid))));
  const allowed = eigen(400000, 2000) / 2;
  // Take moments at C. The reaction at A equals total load minus the prop force.
  const x = 2 + (20 * 1 - (80 - allowed) * 2) / 60;
  assert.ok(x >= 2 && x <= 4);
  assert.ok(Math.abs(x - (pi ** 2 - 1) / 3) < 1e-12);
  assert.ok(solution(8).includes("2\\le x\\le(\\pi^2-1)/3"));
  numberIn(8, x, 3);
});

test("09 侧撑抑制对称一阶模态与 10 圆管离散壁厚验算", () => {
  const y1 = eigen(1200 * 14 ** 2, 4000),
    y2 = eigen(1200 * 14 ** 2, 4000, 2),
    z1 = eigen(1200 * 24 ** 2, 4000);
  assert.ok(y1 < z1 && z1 < y2);
  assert.ok(solution(9).includes("前沿 $y$ 向") && solution(9).includes("后沿 $z$ 向"));
  for (const value of [y1, z1, z1 / y1]) numberIn(9, value);
  const checks = [2, 3, 4, 5].map((t) => {
    const r = 40 - t;
    const A = pi * (40 ** 2 - r ** 2);
    const I = (pi * (40 ** 4 - r ** 4)) / 4;
    const force = eigen(I, 3600);
    assert.ok((force * 1000) / A <= 200);
    assert.ok(columnQuestions[9].explanation.includes(force.toFixed(2)));
    return { t, force, n: force / 36 };
  });
  const selected = checks.filter((c) => c.n >= 2.5);
  assert.equal(selected.length, 2);
  assert.ok(solution(10).includes("t=" + selected[0].t));
  numberIn(10, selected[0].force);
  numberIn(10, selected[0].n);
});
