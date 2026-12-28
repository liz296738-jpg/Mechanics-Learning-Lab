import type { FormulaDraft } from "../catalog";

export const profiles: FormulaDraft[] = [
  {
    id: "section-units",
    pages: "59",
    title: "型钢表单位换算",
    prompt: "查表结果采用 cm，面积、截面系数、惯性矩要怎样换成 mm 制？",
    formula:
      "$$\nA_{\\rm mm^2}=10^2 A_{\\rm cm^2},\\quad W_{\\rm mm^3}=10^3 W_{\\rm cm^3},\\quad I_{\\rm mm^4}=10^4 I_{\\rm cm^4}\n$$",
    condition: "下标表示以相应单位计量的数值，先确认表头与所选弯曲轴。",
    hint: "长度放大十倍，换算因子按长度的幂次变化。",
  },
];
