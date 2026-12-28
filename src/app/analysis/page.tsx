import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { Analysis } from "@/modules/analysis/analysis";

export const metadata = { title: "考情分析" };
export default function AnalysisPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Analysis />
    </Suspense>
  );
}
