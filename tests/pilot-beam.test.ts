import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { beamQuestions, beamDrawings } from "../src/modules/content/pilot/beam";
import { questionSchema } from "../src/modules/content/schema";

const at = (i: number) => beamQuestions[i - 1];
function verifyText(i: number, ...fragments: (string | number)[]) {
  const answer = at(i).answer[0];
  for (const value of fragments) assert.ok(answer.includes(String(value)), at(i).id + " 缺少 " + value);
}
function reactions(L: number, forces: [number, number][], ccw = 0) {
  const b = (forces.reduce((sum, [x, f]) => sum + x * f, 0) - ccw) / L;
  return [forces.reduce((sum, [, f]) => sum + f, 0) - b, b];
}
const sign = (v: number) => (v > 0 ? "+" : "") + v;

test("梁专项的题号、难度、数据格式和图件完整", () => {
  assert.equal(beamQuestions.length, 10);
  for (const [i, q] of beamQuestions.entries()) {
    questionSchema.parse(q);
    assert.equal(q.id, "pilot-beam-" + String(i + 1).padStart(2, "0"));
    assert.equal(q.difficulty, i < 2 ? "easy" : i < 7 ? "medium" : "hard");
    assert.match(q.explanation, /易错点/);
    assert.ok(beamDrawings[q.id]);
    if (q.type === "drawing") assert.ok(beamDrawings[q.id + "-solution"]);
  }
  for (const [id, { width, height }] of Object.entries(beamDrawings)) {
    const svg = readFileSync("public/mechanics/" + id + ".svg", "utf8");
    assert.ok(svg.includes('viewBox="0 0 ' + width + " " + height + '"'));
    assert.doesNotMatch(svg, /NaN|Infinity|<script|<image/);
  }
});

test("梁 01–02：由固定端平衡及跨集中力的两侧极限独立判定单选", () => {
  const v = 6,
    m = -6 * 4 + v * 2.5;
  assert.equal(at(1).options[at(1).answer[0].charCodeAt(0) - 65], "$(" + sign(v) + "," + sign(m) + ")$");
  const [left, right] = reactions(5, [[2, 10]]);
  const jumpV = -right - left,
    jumpM = right * 3 - left * 2;
  assert.equal(
    at(2).options[at(2).answer[0].charCodeAt(0) - 65],
    "$(" + sign(jumpV) + "," + jumpM + ")$",
  );
});

test("梁 03–04：用右段平衡与有向面积验证多选各项", () => {
  const center = (1 + 4) / 2;
  const [a, b] = reactions(6, [[center, 3 * 4]]);
  const choices = (flags: boolean[]) => flags.flatMap((f, i) => (f ? ["ABCD"[i]] : []));
  assert.deepEqual(at(3).answer, choices([a === 7, 5 - center === 1.5, -b === -5, b * (6 - 5) === 5]));
  const load = (6 - -6) / 3;
  const moment = (x: number) => 4 + 6 * x - (load * x * x) / 2;
  const vertex = 6 / load;
  assert.deepEqual(
    at(4).answer,
    choices([load === 2, vertex === 1.5, moment(3) === 0, moment(vertex) === 8.5]),
  );
});

test("梁 05–06：核对力偶跳量、两集中力的分段剪力与弯矩折点", () => {
  const [a, b] = reactions(6, [[4, 9]], 12);
  const l = a * 2,
    r = b * 4 - 9 * 2;
  assert.equal(l - r, 12);
  verifyText(5, "V_{C^-}=V_{C^+}=" + sign(9 - b), "M_{C^-}=" + sign(l), "M_{C^+}=" + sign(r));
  const [ra, rb] = reactions(8, [
    [2, 12],
    [6, 4],
  ]);
  const shear = [ra, ra - 12, -rb];
  const moment = [0, ra * 2, rb * 2, 0];
  assert.equal(moment[1] + shear[1] * 4, moment[2]);
  verifyText(
    6,
    shear.map(sign).join(","),
    [shear[1] - shear[0], shear[2] - shear[1]].join(","),
    moment.join(","),
    "最大值在 C",
  );
});

test("梁 07：用三角形载荷右侧的合力与力臂复算峰值", () => {
  const [, b] = reactions(6, [[2, (6 * 6) / 2]]);
  const u = Math.sqrt(2 * b);
  const moment = b * u - ((u ** 2 / 2) * u) / 3;
  assert.ok(Math.abs(6 - u - 2.536) < 0.0005);
  assert.ok(Math.abs(moment - 8 * Math.sqrt(3)) < 1e-9);
  verifyText(7, "V=12-6x+x^2/2", "M=12x-3x^2+x^3/6", "6-2\\sqrt{3}", (6 - u).toFixed(3), "8\\sqrt{3}");
});

test("梁 08：验证外伸梁两处变号与支座极值", () => {
  const q = 4;
  const [a, b] = reactions(6, [
    [3, q * 6],
    [9, 8],
  ]);
  const peak = a / q,
    zero = 2 * peak;
  const m = (x: number) => -8 * (9 - x) + b * (6 - x) - (q * (6 - x) ** 2) / 2;
  assert.equal(m(zero), 0);
  assert.ok(Math.abs(m(6)) > m(peak));
  verifyText(
    8,
    sign(a),
    sign(a - 6 * q),
    "BC 为 $" + sign(a - 6 * q + b),
    zero + " m 为反弯点",
    peak + " m 处最大正弯矩为 $" + m(peak),
    "M_B=" + m(6),
  );
});

test("梁 09：由左端反力沿梁积分复核集中力偶左右极限", () => {
  const ra = 2 * 6,
    ma = 16 - ra * 3;
  const m = (x: number, jump: number) => ma + ra * x - x * x - jump;
  assert.deepEqual([m(2, 0), m(3, 0), m(3, 16), m(6, 16)], [0, 7, -9, 0]);
  verifyText(9, "V=" + ra + "-2x", "M=16-(6-x)^2", "M=-(6-x)^2", "2 m 处弯矩连续过零", "M_A=" + ma);
});

test("梁 10：遍历轮位并用截面法比较两轮下弯矩", () => {
  let max = 0,
    position = 0;
  for (let step = 0; step <= 6000; step++) {
    const x = step / 1000;
    const [a] = reactions(8, [
      [x, 12],
      [x + 2, 4],
    ]);
    const value = Math.max(a * x, a * (x + 2) - 12 * 2);
    if (value > max) {
      max = value;
      position = x;
    }
  }
  assert.deepEqual([position, max], [3.75, 28.125]);
  verifyText(10, "x=" + position, "左轮 C", max);
});
