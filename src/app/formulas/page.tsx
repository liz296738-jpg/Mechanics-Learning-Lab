import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { FormulaTrainer } from "@/modules/formulas/trainer";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <FormulaTrainer />
    </Suspense>
  );
}
