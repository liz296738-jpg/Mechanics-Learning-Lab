import { BookOpenCheck } from "lucide-react";
import { Rich } from "@/components/markdown";
import { Figure } from "@/components/figure";
import styles from "./grading.module.css";

const steps = [
  ["确定受力", "2 / 2", "已识别竖向载荷和两端反力。"],
  ["列平衡方程", "4 / 4", "以 A 为矩心，$4R_B-12\\times2=0$，再由竖向平衡求出 $R_A$。"],
  ["代入与核算", "2 / 2", "对称荷载下两支座各承担一半，数值正确。"],
  ["单位与方向", "1 / 2", "写出了方向，末行漏写力的单位 kN。"],
];

export function MarkingExample() {
  return (
    <details className={styles.example}>
      <summary>
        <BookOpenCheck size={19} />
        分步评分示范
        <span className="tag">简支梁</span>
      </summary>
      <p className="muted text-sm mb-4">
        下面用一道简支梁例题说明如何给解题步骤分配分值。分数只对应这份例题答案。
      </p>
      <h3>简支梁的竖向反力</h3>
      <p className="mt-2">忽略自重，跨度 4 m 的简支梁跨中受 12 kN 竖向集中力。求两端竖向反力。</p>
      <div className="diagram">
        <Figure kind="beam" />
      </div>
      <div className={styles.inset}>
        <strong>例题作答</strong>
        <Rich>{"$4R_B=12\\times2$，$R_A+R_B=12$。所以 $R_A=R_B=6$，均向上。"}</Rich>
      </div>
      <div className="flex justify-between items-center mt-5">
        <strong>例题评分</strong>
        <strong className="accent">9 / 10 分</strong>
      </div>
      {steps.map(([title, points, note]) => (
        <div className={styles.step} key={title}>
          <div className="flex justify-between mb-1">
            <strong>{title}</strong>
            <b>{points}</b>
          </div>
          <Rich>{note}</Rich>
        </div>
      ))}
      <Rich>{"**建议订正**　$R_A=R_B=6\\,\\mathrm{kN}$，方向均竖直向上。"}</Rich>
    </details>
  );
}
