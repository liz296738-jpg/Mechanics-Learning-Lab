import type { FormulaDraft } from "../catalog";

export const combined: FormulaDraft[] = [
  {
    id: "biaxial-bending",
    pages: "48",
    title: "斜弯曲应力",
    prompt: "绕两条形心主轴同时弯曲，如何计算指定点的正应力？",
    formula: "$$\n\\sigma(y,z)=\\frac{M_z y}{I_z}+\\frac{M_y z}{I_y}\n$$",
    condition: "线弹性小变形，两分矩分别以正 y、正 z 侧受拉为正。",
    hint: "令应力为零即可得到中性轴方程。",
  },
  {
    id: "axial-bending",
    pages: "49",
    title: "拉压与弯曲组合",
    prompt: "轴力 N 与弯矩共同作用时，如何求同一点的正应力？",
    formula: "$$\n\\sigma(y)=\\frac NA+\\frac{M_z y}{I_z}\n$$",
    condition: "轴力拉正压负，y 向下为正，小变形线弹性，忽略二阶效应。",
    hint: "先确定同一截面，再把同一点的两项带符号相加。",
  },
  {
    id: "eccentric-pressure",
    pages: "49",
    title: "偏心受压边缘应力",
    prompt: "压力 P 的偏心距为 e，近侧和远侧边缘应力如何计算？",
    formula: "$$\n\\sigma_{\\rm near,far}=-\\frac PA\\mp\\frac{Pe}{W}\n$$",
    condition: "单向偏心，截面关于弯曲轴对称，忽略附加挠度。",
    hint: "近侧取减号，远侧取加号，远侧可能出现拉应力。",
  },
  {
    id: "kern",
    pages: "50",
    title: "截面核心与无拉条件",
    prompt: "单向偏心受压时，要让全截面无拉应力，偏心距应满足什么条件？",
    formula: "$$\ne\\le\\frac{W_{\\rm far}}{A},\\qquad e_{\\rm rect}\\le\\frac h6\n$$",
    condition: "偏心距取正大小，沿一个形心主轴偏心。矩形的 h 沿偏心方向。",
    hint: "令远侧边缘应力恰好为零，得到临界偏心距。",
  },
  {
    id: "compression-limit",
    pages: "50",
    title: "偏压许可载荷",
    prompt: "仅考虑近侧压应力限制，偏心压力上限如何求？",
    formula: "$$\nP_{\\max}=\\frac{[\\sigma_c]}{1/A+e/W_{\\rm near}}\n$$",
    condition: "偏心距固定，线弹性单向偏压，许用压应力取正大小。",
    hint: "还需校核远缘拉应力和稳定性，取所有上限的最小值。",
  },
  {
    id: "normal-torsion",
    pages: "51",
    title: "正应力与切应力组合",
    prompt: "某点只有一个正应力和一组互等切应力时，第三、第四理论如何简化？",
    formula:
      "$$\n\\sigma_{r3}=\\sqrt{\\sigma^2+4\\tau^2},\\quad\\sigma_{r4}=\\sqrt{\\sigma^2+3\\tau^2}\n$$",
    condition: "平面应力状态，正应力和切应力必须取自同一点。",
    hint: "纯扭转时两个系数分别给出 2 和根号 3。",
  },
  {
    id: "bend-torsion",
    pages: "51",
    title: "圆轴弯扭组合",
    prompt: "圆轴同时受合弯矩 M 和扭矩 T，危险点的相当应力如何计算？",
    formula:
      "$$\n\\sigma_{r3}=\\frac{\\sqrt{M^2+T^2}}W,\\quad\\sigma_{r4}=\\frac{\\sqrt{M^2+0.75T^2}}W\n$$",
    condition: "圆截面或圆环，忽略横向剪力和轴力，W 为抗弯截面系数。",
    hint: "先合成两个正交弯矩。圆截面满足抗扭截面系数为 W 的两倍。",
  },
];
