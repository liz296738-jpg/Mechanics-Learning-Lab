import type { Metadata } from "next";
import { StudyProvider } from "@/modules/study/provider";
import { patternName } from "@/modules/content/practice-labels";
import { Shell } from "@/components/shell";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "力学研习室", template: "%s · 力学研习室" },
  description: `面向西南科技大学 819 工程力学备考，查阅考情分析，学习理论力学和材料力学，完成${patternName}、拓展练习、公式复习与错题订正。`,
  applicationName: "力学研习室",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <StudyProvider>
          <Shell>{children}</Shell>
        </StudyProvider>
      </body>
    </html>
  );
}
