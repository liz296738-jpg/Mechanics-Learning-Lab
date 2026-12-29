import assert from "node:assert/strict";
import test from "node:test";
import { shaftQuestions } from "../src/modules/content/pilot/shaft";
import { questionSchema } from "../src/modules/content/schema";

// Use principal stresses independently of the equivalent moment equations in the solutions.
// Base units throughout: N, mm, MPa. Out-of-plane principal stress is zero.
function stress(normal: number, shear: number) {
  const c = normal / 2;
  const radius = Math.hypot(c, shear);
  const hi = c + radius,
    lo = c - radius;
  return {
    tresca: hi - lo,
    mises: Math.hypot(hi, lo, hi - lo) / Math.SQRT2,
  };
}

const { PI } = Math;
function section(d: number, hole = 0) {
  const r = d / 2,
    a = hole / 2;
  const area = PI * (r ** 2 - a ** 2);
  const polar = (PI * (r ** 4 - a ** 4)) / 2;
  function point(N: number, M: number, T: number, y = r, rho = r) {
    return stress(N / area + (M * y) / (polar / 2), (T * rho) / polar);
  }
  return { r, point };
}

function solve(left: number, right: number, f: (v: number) => number) {
  assert.ok(f(left) < 0 && f(right) > 0);
  for (let i = 0; i < 70; i++) {
    const mid = (left + right) / 2;
    if (f(mid) > 0) right = mid;
    else left = mid;
  }
  return (left + right) / 2;
}

function task(n: number) {
  const q = questionSchema.parse(shaftQuestions[n - 1]);
  assert.equal(q.id, "pilot-shaft-" + String(n).padStart(2, "0"));
  return q;
}

test("圆轴 01、02 · 比较半径、外缘方位及扭矩换向前后的主应力差", () => {
  const { r, point } = section(50);
  const samples = [r, -r, 0, 0];
  const axial = samples.map((y) => point(1300, 0, 18000, y).tresca);
  assert.ok(axial.every((v) => v === axial[0] && v > point(1300, 0, 18000, 0, 0).tresca));
  assert.deepEqual(task(1).answer, ["D"]);
  assert.match(task(1).options[3], /整个外圆周/);
  const edges = samples.map((y) => point(0, 30000, 18000, y).tresca);
  assert.equal(edges[0], edges[1]);
  assert.equal(edges[2], edges[3]);
  assert.ok(edges[0] > edges[2] && edges[2] > 0);
  assert.equal(point(0, 30000, 0, 0).tresca, 0);
  assert.deepEqual(
    samples.map((y) => point(0, 30000, -18000, y).tresca),
    edges,
  );
  assert.deepEqual(task(2).answer, ["A", "B"]);
});

test("圆轴 03、04 · 拉力作用下的扭矩上限与圆管内外壁对比", () => {
  const T = solve(0, 800, (t) => section(40).point(24000 * PI, 0, t * 1000).tresca - 100);
  assert.equal(
    task(3).answer[0],
    String.raw`$[T]=160\pi\,\mathrm{N\cdot m}\approx` +
      T.toFixed(1) +
      String.raw`\,\mathrm{N\cdot m}$。`,
  );
  const tube = section(40, 20);
  const outer = tube.point(12000 * PI, 0, 75000 * PI);
  assert.ok(outer.mises > tube.point(12000 * PI, 0, 75000 * PI, 10, 10).mises);
  const q = task(4);
  assert.equal(
    q.options[q.answer[0].charCodeAt(0) - 65],
    "$" + outer.mises.toFixed(1) + String.raw`\,\mathrm{MPa}$`,
  );
});

test("圆轴 05、06 · 以截面平衡检验悬臂和两反向扭转力偶", () => {
  const values = [0, 100, 250, 500].map(
    (x) => stress((1200 * (500 - x)) / 10000, 800000 / 20000).tresca,
  );
  assert.equal(Math.max(...values), values[0]);
  assert.ok(task(5).answer[0].includes("固定端上缘受拉、下缘受压"));
  assert.ok(task(5).answer[0].includes("=" + values[0] + String.raw`\,\mathrm{MPa}`));
  const leftReaction = -(600 - 400);
  const segments = [leftReaction, leftReaction + 600].map(
    (t) => stress(300000 / 5000, (1000 * t) / 10000).tresca,
  );
  assert.ok(segments[1] > segments[0]);
  const q = task(6);
  assert.equal(
    q.options[q.answer[0].charCodeAt(0) - 65],
    "BC 段，$" + segments[1] + String.raw`\,\mathrm{MPa}$`,
  );
});

test("圆轴 07、08 · 逐规格选径与同截面上下缘应力叠加", () => {
  const evaluate = (d: number) => section(d).point(0, Math.hypot(480000, 640000), 800000).mises;
  const limit = solve(20, 80, (d) => 115 - evaluate(d));
  const feasible = [44, 45, 46, 48].find((d) => evaluate(d) <= 115);
  const result = task(7).answer[0];
  assert.ok(result.includes(limit.toFixed(2)));
  assert.ok(result.includes("选用 $" + feasible + "\\,"));
  const bar = section(40);
  const [A, B] = [-bar.r, bar.r].map((y) => bar.point(8000 * PI, 160000 * PI, 120000 * PI, y));
  assert.ok(B.tresca > A.tresca && B.mises > A.mises && B.tresca > 115 && B.mises < 115);
  const answer = task(8).answer[0];
  assert.match(answer, /下缘 B 控制/);
  assert.ok(answer.includes("第三理论 $" + B.tresca.toFixed(2)));
  assert.ok(answer.includes("第四理论 $" + B.mises.toFixed(2)));
  assert.match(answer, /不通过。第四理论 .*，通过。/);
});

test("圆轴 09、10 · 阶梯轴临界扭矩及齿轮轴外缘逐角扫描", () => {
  const left = (t: number) => section(50).point(0, 600000, t * 1000).tresca;
  const right = (t: number) => section(40).point(0, 200000, t * 1000).tresca;
  const crossing = solve(0, 1000, (t) => right(t) - left(t));
  const comparison = task(9).answer[0];
  assert.ok(comparison.includes(crossing.toFixed(2)));
  assert.ok(right(300) > left(300));
  assert.ok(comparison.includes("B 右侧") && comparison.includes(right(300).toFixed(2)));
  const axle = section(40);
  // Evaluate the two bending contributions independently in the end view.
  const sweep = Array.from({ length: 3600 }, (_, i) => {
    const angle = (2 * PI * i) / 3600;
    const bending = 240 * (Math.sin(angle) + 0.75 * Math.cos(angle));
    return axle.point(0, bending, 120).mises;
  });
  const peak = Math.max(...sweep);
  const index = sweep.indexOf(peak);
  assert.ok(index === 531 || index === 2331);
  assert.ok(Math.abs(sweep[(index + 1800) % 3600] - peak) < 1e-12);
  const gear = task(10).answer[0];
  assert.ok(gear.includes((100 / peak / 1000).toFixed(3)));
  assert.match(gear, /左下与右上/);
});
