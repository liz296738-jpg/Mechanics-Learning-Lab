import type { Metadata } from "next";
import { StudyProvider } from "@/modules/study/provider";
import { Shell } from "@/components/shell";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "力学研习室", template: "%s · 力学研习室" },
  description: "按知识点学习工程力学，完成配套练习和错题订正。",
  robots: { index: false, follow: false },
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
