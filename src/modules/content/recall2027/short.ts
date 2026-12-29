import type { RecallItem } from "./types";

const tex = String.raw;

export const shortItems: RecallItem[] = [
  {
    id: "recall-2027-fill-1",
    title: "矩形边上四个力的合力矩",
    page: 1,
    topicIds: ["moment", "reduction"],
    type: "blank",
    difficulty: "easy",
    stem: tex`如图，矩形 $ABCD$ 的边长 $AB=a,\,BC=b$，四个力沿各边作用，且 $F_1=F_2=F_3=F_4=4\,\mathrm{N}$。取逆时针为正，力系对 $B$ 点的合力矩为 $\underline{\qquad\quad}$。`,
    options: [],
    answer: [tex`$M_B=+4\,\mathrm{N}\cdot(a+b)$，方向为逆时针。`],
    explanation: tex`**先找过矩心的作用线。** $F_1$ 沿 $AB$ 向右，$F_2$ 沿 $BC$ 向上。两条作用线都通过 $B$，力臂均为零。

**再逐力判断转向。** 上边的 $F_3$ 向左，作用线在 $B$ 上方，力臂为 $b$。左边的 $F_4$ 向下，作用线在 $B$ 左方，力臂为 $a$。两力都使矩形绕 $B$ 逆时针转动，故

$$
M_B=F_3 b+F_4 a=4\,\mathrm{N}\cdot(a+b).
$$

若 $a,b$ 的数值以米计，合力矩的数值为 $+4(a+b)$，单位为 $\mathrm{N\cdot m}$。

**复核与易错点。** 将上下两力、左右两力分别配成力偶，力偶臂依次为 $b$ 和 $a$，两力偶同向。四力的矢量和虽为零，合力矩仍可非零。`,
  },
  {
    id: "recall-2027-fill-2",
    title: "搭接销钉的单剪切与挤压",
    page: 1,
    topicIds: ["pin-shear", "bearing"],
    type: "blank",
    difficulty: "easy",
    stem: tex`两块厚度均为 $h$ 的板通过直径为 $d$ 的圆柱销搭接，受到大小相等、方向相反的拉力 $F$。销钉为单剪切，忽略摩擦。销钉剪力为 $\underline{\qquad}$，平均剪应力为 $\underline{\qquad}$，板与销钉间的平均挤压应力为 $\underline{\qquad}$。`,
    options: [],
    answer: [tex`依次为 $F$，$\dfrac{4F}{\pi d^2}$，$\dfrac{F}{dh}$。`],
    explanation: tex`**确定传力大小。** 上板受向右的拉力 $F$，销钉对上板的作用力向左，大小为 $F$。由作用与反作用，上板向右推销钉，下板向左推销钉。在两板交界处切开销钉，取上半段作水平力平衡，截面剪力的大小为 $F_S=F$。

**计算剪应力。** 只有一个剪切面，面积为销钉横截面积 $A_s=\pi d^2/4$，故

$$
\tau_{\mathrm{avg}}=\frac{F_S}{A_s}=\frac{4F}{\pi d^2}.
$$

**计算挤压应力。** 单块板的孔壁与销钉接触，沿受力方向投影得到宽为 $d$、高为 $h$ 的矩形。每块板各传递大小为 $F$ 的力，故平均挤压应力的大小为 $\sigma_{\mathrm{bs}}=F/(dh)$。

**易错点。** 两个方向相反的拉力分别作用在两块板上，求单个剪切面的内力时不能相加。挤压面积取一块板的投影面积，误用 $2dh$ 会把结果减半。若力用 $\mathrm N$、长度用 $\mathrm{mm}$，两种应力的单位均为 $\mathrm{MPa}$。`,
  },
  {
    id: "recall-2027-fill-3",
    title: "半径变化对扭转切应力和弯曲挠度的影响",
    page: 1,
    topicIds: ["circular-shaft-shear", "beam-deflection-curve", "section-inertia-radius"],
    type: "blank",
    difficulty: "medium",
    stem: tex`实心圆截面杆的半径增大至原来的两倍，材料、长度及外载荷不变。在给定扭矩作用下最大扭转切应力变为原来的 $\underline{\qquad}$ 倍；在相同横向载荷及支承条件下，按线弹性小挠度弯曲理论，最大挠度变为原来的 $\underline{\qquad}$ 倍（忽略自重变化）。`,
    options: [],
    answer: [tex`依次为 $\dfrac18$，$\dfrac1{16}$。`],
    explanation: tex`**扭转看截面外缘。** 设原半径为 $r$，新半径为 $2r$。实心圆截面的极惯性矩为 $I_p=\pi r^4/2$。在相同扭矩 $T$ 下，最大切应力出现在距轴线 $r$ 的外缘，原值为

$$
\tau_{\max}=\frac{|T|r}{I_p}=\frac{2|T|}{\pi r^3}.
$$

半径加倍后，分子中的外缘距离加倍，极惯性矩变为原来的 $16$ 倍，故应力之比为 $2/16=1/8$。

**弯曲看抗弯刚度。** 绕截面形心直径的惯性矩 $I_z=\pi r^4/4$。材料不变，$E$ 不变，半径加倍使全杆的 $EI_z$ 变为原来的 $16$ 倍。在相同载荷、跨度和支承条件下，线弹性小挠度解与抗弯刚度成反比，故最大挠度之比为 $1/16$。

**易错点。** $I_p$ 和 $I_z$ 都随半径的四次方变化，但求外缘扭转切应力要用抗扭截面系数 $W_p=I_p/r$，它只随半径的三次方变化。`,
  },
  {
    id: "recall-2027-choice-1",
    title: "对称集中载荷下梁内各点的应力状态",
    page: 2,
    topicIds: ["stress-element", "shear-first-moment", "neutral-axis-curvature", "section"],
    type: "single",
    difficulty: "medium",
    stem: tex`如图，等截面矩形简支梁受到两个对称的集中力 $F$。$A$ 位于中性轴，$B, D$ 位于截面内部且在中性轴下方，$C$ 位于两载荷之间的中性轴下方。按初等梁理论，各点应力状态依次为（　）。`,
    options: [
      "纯剪切、正应力与切应力共同作用、单向拉伸、正应力与切应力共同作用",
      "单向拉伸、纯剪切、单向压缩、纯剪切",
      "纯剪切、单向拉伸、纯剪切、单向拉伸",
      "单向压缩、纯剪切、单向拉伸、单向压缩",
    ],
    answer: ["A"],
    explanation: tex`**先按载荷位置分段。** 两个集中力均竖直向下，由对称性和竖向平衡，两支座各提供向上的反力 $F$。取左段分析，剪力从左到右依次为 $+F$、$0$、$-F$。跨内弯矩为正，梁下部受拉。

**再看各点的高度。** 取中性轴为 $y=0$，向上为正。弯曲正应力 $\sigma_x=-My/I_z$。矩形截面的切应力沿高度呈抛物线分布，剪力非零时，中性轴上切应力的绝对值最大，上下边缘为零。

- $A$ 在左外段的中性轴上，$\sigma_x=0$、$\tau\ne0$，为纯剪切。
- $B$ 在左外段中性轴下方的截面内部，$\sigma_x>0$、$\tau\ne0$，同时承受正应力和切应力。
- $C$ 在两载荷之间，剪力为零，弯矩为非零常量。该点位于中性轴下方，只有拉应力，为单向拉伸。
- $D$ 在右外段，剪力与左外段反号。该点仍在中性轴下方的截面内部，两种应力均非零。

**易错点。** 中性轴只保证弯曲正应力为零。两力之间的剪力为零，也不能据此断定弯矩为零。逐点对照可选 A。`,
  },
  {
    id: "recall-2027-choice-2",
    title: "等双向拉伸下的四种相当应力",
    page: 2,
    topicIds: ["failure-criteria", "three-dimensional-hooke-law"],
    type: "single",
    difficulty: "medium",
    stem: tex`某点主应力为 $\sigma_1=\sigma_2=\sigma>0,\,\sigma_3=0$，泊松比 $\nu=0.3$。四种强度理论中，相当应力与其余三种不同的是（　）。`,
    options: ["第一强度理论", "第二强度理论", "第三强度理论", "第四强度理论"],
    answer: ["B"],
    explanation: tex`**逐一代入有序主应力。** 两个主方向等幅受拉，第三个主方向的正应力为零。

1. 第一强度理论取最大拉应力，$\sigma_{\mathrm{r1}}=\sigma_1=\sigma$。
2. 第二强度理论取最大伸长线应变。由广义胡克定律，$\sigma_{\mathrm{r2}}=E\varepsilon_1=\sigma_1-\nu(\sigma_2+\sigma_3)=(1-0.3)\sigma=0.7\sigma$。
3. 第三强度理论取最大切应力的两倍，$\sigma_{\mathrm{r3}}=\sigma_1-\sigma_3=\sigma$。
4. 第四强度理论取畸变能相当应力。三组主应力差依次为 $0$、$\sigma$、$-\sigma$，故 $\sigma_{\mathrm{r4}}=\sqrt{(0^2+\sigma^2+(-\sigma)^2)/2}=\sigma$。

只有第二强度理论给出 $0.7\sigma$，选 B。

**易错点。** 虽然两个面内主应力相等，第三向主应力仍为零。计算最大切应力要比较三个主应力，漏掉 $\sigma_3$ 会误得零。`,
  },
  {
    id: "recall-2027-choice-3",
    title: "中性层的长度和曲率变化",
    page: 2,
    topicIds: ["neutral-axis-curvature", "beam-deflection-curve"],
    type: "single",
    difficulty: "easy",
    stem: tex`等截面直梁在对称面内发生非零平面弯曲，按线弹性小变形理论且无轴力，中性层纤维在有弯矩处的长度和曲率变化为（　）。`,
    options: ["长度变长，曲率改变", "长度变长，曲率不变", "长度不变，曲率改变", "长度不变，曲率不变"],
    answer: ["C"],
    explanation: tex`**用轴向应变判断长度。** 无轴力时，按平截面假设，距中性层 $y$ 处的纤维轴向应变为 $\varepsilon_x=-y\kappa$，其中 $\kappa$ 为有符号曲率。在中性层上 $y=0$，所以 $\varepsilon_x=0$，纤维长度不变。

**用弯矩判断曲率。** 直梁初始曲率为零。在线弹性范围内，有弯矩处的曲率大小为 $|\kappa|=|M|/(EI_z)>0$，故曲率发生改变。两项合起来选 C。

**易错点。** 长度描述沿纤维量得的弧长，曲率描述切线方向沿弧长变化的快慢。一段保持原长的纤维也可以由直线弯成曲线。`,
  },
  {
    id: "recall-2027-choice-4",
    title: "等面积圆杆与方杆的欧拉临界压力",
    page: 2,
    topicIds: ["pinned-column-buckling", "effective-length-slenderness", "section-inertia-radius"],
    type: "single",
    difficulty: "medium",
    stem: tex`两根细长压杆的材料、长度、支承条件及截面面积相同，截面分别为实心圆形和实心正方形，均适用欧拉公式。其临界压力关系为（　）。`,
    options: ["圆形较大", "正方形较大", "两者相等", "无法确定"],
    answer: ["B"],
    explanation: tex`**找出决定差异的量。** 欧拉公式为 $F_{\mathrm{cr}}=\pi^2 EI_{\min}/(\mu L)^2$。两杆的弹性模量 $E$ 和计算长度 $\mu L$ 相同，只需比较截面的最小形心主惯性矩。

**把惯性矩都写成面积的函数。** 记共同面积为 $A$。对半径为 $r$ 的实心圆，$A=\pi r^2$。对边长为 $a$ 的实心正方形，$A=a^2$。两种截面各自的两个形心主惯性矩相等，故

$$
I_{\text{圆}}=\frac{\pi r^4}{4}=\frac{A^2}{4\pi},\qquad
I_{\text{方}}=\frac{a^4}{12}=\frac{A^2}{12}.
$$

**比较临界压力。** 方杆与圆杆的临界压力之比为 $I_{\text{方}}/I_{\text{圆}}=\pi/3\approx1.047$，方杆约高 $4.7\%$，选 B。

**易错点。** 等面积只说明用料相同，材料在形心轴两侧的分布仍会改变抗弯刚度。圆截面应取绕直径的惯性矩，误用极惯性矩 $\pi r^4/2$ 会把圆杆的临界压力算大一倍。`,
  },
];
