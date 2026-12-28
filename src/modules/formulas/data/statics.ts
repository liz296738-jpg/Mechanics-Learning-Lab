import type { FormulaDraft } from "../catalog";

export const statics: FormulaDraft[] = [
  {
    id: "force-sum",
    pages: "6",
    title: "共点力合成",
    prompt: "夹角为 $\\alpha$ 的两个共点力，合力有多大？",
    formula: "$$\nR=\\sqrt{F_1^2+F_2^2+2F_1F_2\\cos\\alpha}\n$$",
    condition: "两力同起点，$\\alpha$ 为两力方向之间的夹角。",
    hint: "同向取和，反向取差的绝对值。",
  },
  {
    id: "two-force-body",
    pages: "6–8",
    title: "二力平衡",
    prompt: "只在 A、B 两点受力的刚体平衡时，端力满足什么关系？",
    formula: "$$\n\\vec F_A=-\\vec F_B,\\qquad\\vec F_A\\parallel AB\n$$",
    condition: "两力非零，忽略自重，构件不受额外力偶。",
    hint: "端力沿两作用点连线，弯杆也适用。",
  },
  {
    id: "contact-reaction",
    pages: "7",
    title: "光滑接触反力",
    prompt: "已知接触面指向物体的单位法线 $\\mathbf n$，如何写支持力？",
    formula: "$$\n\\mathbf R=N\\mathbf n,\\qquad N\\ge0\n$$",
    condition: "单侧光滑接触，不计黏附和摩擦。",
    hint: "解出负压力时，检查接触是否已经脱开。",
  },
  {
    id: "hinge-couple",
    pages: "7–8",
    title: "铰支座的反力",
    prompt: "平面固定铰能提供哪些反力？",
    formula: "$$\n\\mathbf R=R_x\\mathbf i+R_y\\mathbf j,\\qquad M_A=0\n$$",
    condition: "理想铰约束两向平移，允许转动。",
    hint: "固定端还要增加一个未知反力偶。",
  },
];
