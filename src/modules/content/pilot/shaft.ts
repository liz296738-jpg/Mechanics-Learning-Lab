import type { Question } from "../schema";

const tex = String.raw;
const topic = "combined-torsion-strength";
const base = { version: 1, aiAssisted: true, source: "原创专项 · 圆轴拉扭与弯扭组合" };
const model = "按静载名义应力计算，忽略横向剪力产生的切应力和局部应力集中。";

export const shaftQuestions: Question[] = [
  {
    ...base,
    id: "pilot-shaft-01",
    topicIds: [topic, "circular-shaft-shear"],
    type: "single",
    difficulty: "easy",
    score: 3,
    stem: tex`实心等直圆轴同时承受沿轴线的拉力 $N>0$ 和扭矩 $T>0$。在远离两端的截面上，按第三强度理论，哪些点的相当应力最大？`,
    options: ["只有圆心 O", "只有上下两点 A、B", "只有左右两点 C、D", "整个外圆周上的点"],
    answer: ["D"],
    explanation: tex`1. 形心拉力产生均匀正应力 $\sigma=N/A$。圆心和外缘的这部分应力相同。

2. 距圆心 $\rho$ 处的扭转切应力大小为 $|T|\rho/I_p$。第三理论相当应力 $\sigma_{r3}=\sqrt{\sigma^2+4\tau^2}$ 随 $\rho$ 增大，在外圆周上处处达到同一最大值。

**易错点**　外缘各点的切应力方向不同，但大小相等。这里没有弯矩，不能只选上、下边缘。`,
  },
  {
    ...base,
    id: "pilot-shaft-02",
    topicIds: [topic, "neutral-axis-curvature"],
    type: "multiple",
    difficulty: "easy",
    score: 4,
    stem: tex`实心圆轴受端部纯弯矩 $M$ 和扭矩 $T$，两者均不为零。弯曲中性轴为水平直径 CD，A、B 为竖直直径两端。按第三强度理论，以下哪些说法正确？`,
    options: [
      "A、B 两点的相当应力相等",
      "C、D 两点的弯曲正应力都为零",
      "C 点的相当应力为零",
      "只反转扭矩的方向，危险点将移至 C、D",
    ],
    answer: ["A", "B"],
    explanation: tex`1. A、B 两点的弯曲正应力大小均为 $|M|/W$，符号相反。C、D 位于中性轴上，弯曲正应力为零。

2. 四点都在外缘，切应力大小均为 $|T|/W_p$。代入 $\sigma_{r3}=\sqrt{\sigma^2+4\tau^2}$，A、B 同时最危险，C、D 的相当应力仍为 $2|T|/W_p>0$。

**易错点**　反转扭矩会改变切应力方向，但平方项不变，危险点仍在 A、B。`,
  },
  {
    ...base,
    id: "pilot-shaft-03",
    topicIds: [topic, "allowable"],
    type: "calculation",
    difficulty: "medium",
    score: 8,
    options: [],
    stem: tex`直径 $d=40\,\mathrm{mm}$ 的实心圆轴受恒定形心拉力 $N=24\pi\,\mathrm{kN}$ 和扭矩 $T$。许用正应力 $[\sigma]=100\,\mathrm{MPa}$。按第三强度理论求允许传递的最大扭矩大小，忽略端部效应。`,
    answer: [tex`$[T]=160\pi\,\mathrm{N\cdot m}\approx502.7\,\mathrm{N\cdot m}$。`],
    explanation: tex`1. 面积 $A=\pi d^2/4=400\pi\,\mathrm{mm^2}$，故 $\sigma=N/A=60\,\mathrm{MPa}$。

2. 外缘处 $\sigma^2+4\tau^2\le100^2$，得 $|\tau|\le\sqrt{100^2-60^2}/2=40\,\mathrm{MPa}$。

3. $W_p=\pi d^3/16=4000\pi\,\mathrm{mm^3}$，所以 $[T]=40W_p=160000\pi\,\mathrm{N\cdot mm}=160\pi\,\mathrm{N\cdot m}$。

**易错点**　先扣除轴向正应力的平方项，再开方求许用切应力。直接令 $\tau=[\sigma]/2$ 会高估承载能力。`,
  },
  {
    ...base,
    id: "pilot-shaft-04",
    topicIds: [topic, "circular-shaft-shear"],
    type: "single",
    difficulty: "medium",
    score: 5,
    stem: tex`同心空心圆轴的外径 $D=40\,\mathrm{mm}$、内径 $d=20\,\mathrm{mm}$，受形心拉力 $12\pi\,\mathrm{kN}$ 及扭矩 $75\pi\,\mathrm{N\cdot m}$。忽略端部效应，按第四强度理论，最大相当应力约为多少？`,
    options: [
      tex`$43.6\,\mathrm{MPa}$`,
      tex`$52.9\,\mathrm{MPa}$`,
      tex`$56.6\,\mathrm{MPa}$`,
      tex`$80.0\,\mathrm{MPa}$`,
    ],
    answer: ["B"],
    explanation: tex`1. 有效面积 $A=\pi(D^2-d^2)/4=300\pi\,\mathrm{mm^2}$，轴向正应力为 $40\,\mathrm{MPa}$。

2. 外壁处抗扭截面系数 $W_p=\pi(D^4-d^4)/(16D)=3750\pi\,\mathrm{mm^3}$，故 $\tau_{\max}=75000\pi/W_p=20\,\mathrm{MPa}$。

3. 外壁的第四理论相当应力 $\sqrt{40^2+3\times20^2}=20\sqrt7\approx52.9\,\mathrm{MPa}$。

**易错点**　内壁半径仅为外壁的一半，代入内壁切应力会误选第一项。第三理论则会得到 $56.6\,\mathrm{MPa}$。`,
  },
  {
    ...base,
    id: "pilot-shaft-05",
    topicIds: [topic, "section"],
    type: "calculation",
    difficulty: "medium",
    score: 10,
    options: [],
    stem:
      tex`等截面悬臂圆轴长 $L=0.50\,\mathrm m$，自由端轴心受竖直向下的力 $F=1.2\,\mathrm{kN}$，并受扭矩 $T=0.80\,\mathrm{kN\cdot m}$。抗弯截面系数 $W=10000\,\mathrm{mm^3}$。求危险截面、危险点及最大第三理论相当应力，并说明危险点受拉或受压。` +
      model,
    answer: [tex`固定端上缘受拉、下缘受压，两点同样危险。$\sigma_{r3,\max}=100\,\mathrm{MPa}$。`],
    explanation: tex`1. 在距自由端 $s$ 处截开，$|M|=Fs$，扭矩沿轴不变。固定端弯矩幅值最大，为 $FL=600\,\mathrm{N\cdot m}$。

2. 下弯的悬臂上缘伸长、下缘缩短。两点弯曲正应力分别为 $+60$ 和 $-60\,\mathrm{MPa}$。取 $W_p=2W$ 得扭转切应力大小 $800000/20000=40\,\mathrm{MPa}$。

3. 两点均有 $\sigma_{r3}=\sqrt{60^2+4\times40^2}=100\,\mathrm{MPa}$。

**易错点**　下缘的负号代表受压。按第三理论比较相当应力时，不能直接舍去受压侧。`,
  },
  {
    ...base,
    id: "pilot-shaft-06",
    topicIds: [topic, "transmission-torque"],
    type: "single",
    difficulty: "medium",
    score: 5,
    stem: tex`等截面圆轴左端 A 固定，轴上 B 处及右端 C 处分别施加方向相反的扭转力偶，大小为 $600$、$400\,\mathrm{N\cdot m}$。C 端另施加纯弯矩 $M=300\,\mathrm{N\cdot m}$。已知 $W=5000\,\mathrm{mm^3}$，忽略局部效应。哪段轴更危险，最大第三理论相当应力为多少？`,
    options: [
      tex`AB 段，$72.1\,\mathrm{MPa}$`,
      tex`AB 段，$208.8\,\mathrm{MPa}$`,
      tex`BC 段，$100\,\mathrm{MPa}$`,
      tex`BC 段，$60\,\mathrm{MPa}$`,
    ],
    answer: ["C"],
    explanation: tex`1. 每次取切口右侧为研究对象。BC 段只有 C 端扭转力偶，$|T_{BC}|=400\,\mathrm{N\cdot m}$。AB 段右侧有两个反向力偶，$|T_{AB}|=|600-400|=200\,\mathrm{N\cdot m}$。

2. 两段的弯矩大小均为 $300\,\mathrm{N\cdot m}$。用 $W_p=2W$ 把第三理论写为 $\sigma_{r3,\max}=\sqrt{M^2+T^2}/W$。

3. 弯矩、扭矩换为 $\mathrm{N\cdot mm}$ 后，AB 段为 $72.1\,\mathrm{MPa}$，BC 段为 $100\,\mathrm{MPa}$，故 BC 段更危险。

**易错点**　同一侧的外扭矩要按统一正向代数求和。若将两者大小相加，会误判 AB 段控制强度。`,
  },
  {
    ...base,
    id: "pilot-shaft-07",
    topicIds: [topic, "shaft-diameter", "biaxial-bending"],
    type: "calculation",
    difficulty: "medium",
    score: 10,
    options: [],
    stem:
      tex`实心圆轴的同一危险截面上有两个互相垂直的弯矩分量 $M_y=480\,\mathrm{N\cdot m}$、$M_z=640\,\mathrm{N\cdot m}$，另有扭矩 $T=800\,\mathrm{N\cdot m}$。许用正应力为 $115\,\mathrm{MPa}$。按第四强度理论求所需最小直径，再从 $44,45,46,48\,\mathrm{mm}$ 中选用最小合格直径。` +
      model,
    answer: [tex`$d_{\min}\approx45.43\,\mathrm{mm}$，选用 $46\,\mathrm{mm}$。`],
    explanation: tex`1. 合弯矩 $M=\sqrt{480^2+640^2}=800\,\mathrm{N\cdot m}$，在垂直于合弯矩方向的直径两端，弯曲正应力幅值为 $M/W$。

2. 用 $W_p=2W$，得到第四理论等效弯矩 $M_e=\sqrt{M^2+3T^2/4}\approx1058.30\,\mathrm{N\cdot m}$。

3. 由 $32M_e/(\pi d^3)\le[\sigma]$ 得 $d_{\min}=\sqrt[3]{32\times1058300.5/(115\pi)}\approx45.43\,\mathrm{mm}$。复算 $45$ 和 $46\,\mathrm{mm}$ 时的相当应力分别为 $118.30$ 和 $110.75\,\mathrm{MPa}$。

**易错点**　弯矩分量先按矢量合成，再按指定强度理论计入扭矩。选择规格时必须向满足强度条件的一侧取值。`,
  },
  {
    ...base,
    id: "pilot-shaft-08",
    topicIds: [topic, "axial-force-and-bending", "failure-criteria"],
    type: "calculation",
    difficulty: "hard",
    score: 12,
    options: [],
    stem:
      tex`直径 $40\,\mathrm{mm}$ 的实心圆轴同时受形心拉力 $N=8\pi\,\mathrm{kN}$、弯矩 $M=160\pi\,\mathrm{N\cdot m}$ 和扭矩 $T=120\pi\,\mathrm{N\cdot m}$。弯矩单独作用时，上缘 A 受压，下缘 B 受拉。取 $[\sigma]=115\,\mathrm{MPa}$，求危险点，分别按第三、第四强度理论校核。` +
      model,
    answer: [
      tex`下缘 B 控制。第三理论 $116.62\,\mathrm{MPa}$，不通过。第四理论 $112.69\,\mathrm{MPa}$，通过。`,
    ],
    explanation: tex`1. $A_{\rm s}=400\pi\,\mathrm{mm^2}$，$W=2000\pi\,\mathrm{mm^3}$，$W_p=4000\pi\,\mathrm{mm^3}$。均匀拉应力为 $20\,\mathrm{MPa}$，最大弯曲正应力幅值为 $80\,\mathrm{MPa}$。

2. 先叠加正应力，$\sigma_A=20-80=-60\,\mathrm{MPa}$，$\sigma_B=20+80=100\,\mathrm{MPa}$。B 点的正应力绝对值最大，且扭转切应力也达到最大值 $30\,\mathrm{MPa}$。

3. B 点第三理论给出 $\sqrt{100^2+4\times30^2}=116.62\,\mathrm{MPa}>115\,\mathrm{MPa}$，第四理论给出 $\sqrt{100^2+3\times30^2}=112.69\,\mathrm{MPa}<115\,\mathrm{MPa}$。

**易错点**　弯矩单独作用时两缘对称，叠加拉力后两缘的正应力绝对值已经不同。应按题目指定的理论分别报告结论。`,
  },
  {
    ...base,
    id: "pilot-shaft-09",
    topicIds: [topic, "bending-section-modulus", "section"],
    type: "calculation",
    difficulty: "hard",
    score: 15,
    options: [],
    stem:
      tex`左端 A 固定的实心阶梯轴，AB 段长 $400\,\mathrm{mm}$、直径 $50\,\mathrm{mm}$，BC 段长 $200\,\mathrm{mm}$、直径 $40\,\mathrm{mm}$。C 端轴心受竖直向下的力 $F=1\,\mathrm{kN}$，另受可变扭矩 $T\ge0$。按第三强度理论求两段最大相当应力相等时的扭矩，并判断 $T=300\,\mathrm{N\cdot m}$ 时哪个截面控制强度。` +
      model,
    answer: [
      tex`分界扭矩约为 $271.46\,\mathrm{N\cdot m}$。当 $T=300\,\mathrm{N\cdot m}$ 时，B 右侧小直径截面控制，最大相当应力约 $57.38\,\mathrm{MPa}$。`,
    ],
    explanation: tex`1. 各段内的扭矩不变，弯矩幅值向左增大。AB 段检查 A 截面，$|M_A|=600\,\mathrm{N\cdot m}$。BC 段检查 B 右侧，$|M_{B^+}|=200\,\mathrm{N\cdot m}$。

2. 写出 $\sigma_{r3,\max}=32\sqrt{M^2+T^2}/(\pi d^3)$。令两处数值相等，力矩均以 $\mathrm{N\cdot m}$ 计，平方整理得 $200^2+T^2=(40/50)^6(600^2+T^2)$。

3. 解得 $T\approx271.46\,\mathrm{N\cdot m}$。代入 $T=300\,\mathrm{N\cdot m}$ 并将力矩换成 $\mathrm{N\cdot mm}$，A 截面为 $54.66\,\mathrm{MPa}$，B 右侧为 $57.38\,\mathrm{MPa}$，后者先达到强度限值。

**易错点**　阶梯处两侧的弯矩相同，但截面系数不同。要把每处的内力与该处的轴径配对。`,
  },
  {
    ...base,
    id: "pilot-shaft-10",
    topicIds: [topic, "biaxial-bending", "moment"],
    type: "calculation",
    difficulty: "hard",
    score: 15,
    options: [],
    stem:
      tex`实心悬臂圆轴直径 $40\,\mathrm{mm}$，自由端齿轮中心 O 距固定端 $240\,\mathrm{mm}$。从自由端看，节圆最右点受竖直向下的切向力 $F$ 和水平指向 O 的径向力 $0.75F$。节圆半径 $120\,\mathrm{mm}$，忽略自重。取 $[\sigma]=100\,\mathrm{MPa}$，按第四强度理论求许可切向力，并指出危险点所在的直径方向。` +
      model,
    answer: [
      tex`$[F]\approx1.979\,\mathrm{kN}$。危险点在固定端平行于横向合力的直径两端，即左下与右上两点。`,
    ],
    explanation: tex`1. 将齿轮受力平移到 O。两垂直分力合成为 $\sqrt{F^2+(0.75F)^2}=1.25F$。径向力通过 O，只有切向力产生扭矩。若 $F$ 以 N 计，则 $|T|=120F\,\mathrm{N\cdot mm}$。

2. 固定端合弯矩最大，$M=240\times1.25F=300F\,\mathrm{N\cdot mm}$。该处的弯曲中性轴垂直于横向合力。沿合力方向的直径两端同时具有最大的弯曲正应力幅值和扭转切应力幅值。

3. 取 $W=2000\pi\,\mathrm{mm^3}$，由 $\sqrt{M^2+3T^2/4}\le W[\sigma]$ 得 $[F]=200000\pi/\sqrt{300^2+3\times120^2/4}\approx1979\,\mathrm N$。

**易错点**　把整个横向合力乘节圆半径会多算扭矩。切向力与径向力都引起弯曲，只有切向力参与传扭。`,
  },
];

const labels: Record<string, string> = {
  "01": "圆轴承受轴心拉力与扭矩，截面标注圆心 O 和四个外缘点",
  "02": "端部力偶使轴在竖直面内弯曲，同时绕轴扭转，截面上 CD 是弯曲中性轴",
  "03": "直径 40 毫米的实心圆轴在恒定拉力下传递可变扭矩",
  "04": "空心圆轴承受拉力和扭矩，同心圆环外径 40 毫米、内径 20 毫米",
  "05": "悬臂圆轴长 0.50 米，轴端施加竖直向下的力和扭矩",
  "06": "固定端 A、加载处 B 和自由端 C，B 与 C 的扭转力偶反向，C 端另施加弯矩",
  "07": "同一圆截面受两个正交弯矩和绕轴线的扭矩",
  "08": "圆轴同时受轴心拉力、端弯矩和扭矩，截面上缘 A、下缘 B",
  "09": "悬臂阶梯轴由两段组成，较细的自由端承受向下集中力与扭矩",
  "10": "悬臂轴带齿轮，端视图中节圆右缘有向下切向力与向左径向力",
  "05-solution": "固定端上缘受拉、下缘受压，扭转切应力在两点的大小相同",
  "08-solution": "截面正应力由上缘负 60 线性变化到下缘正 100 兆帕",
  "10-solution": "平移后的横向合力指向左下方，固定端的两个危险点落在与合力平行的直径两端",
};
export const shaftDrawings: Record<string, { alt: string; width: number; height: number }> =
  Object.fromEntries(
    Object.entries(labels).map(([key, alt]) => ["pilot-shaft-" + key, { alt, width: 600, height: 256 }]),
  );
