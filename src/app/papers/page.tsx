import { patternName } from "@/modules/content/practice-labels";
import { Suspense } from "react";
import { PatternLibrary } from "@/modules/practice/pattern-library";
import { Loading } from "@/components/ui";
export const metadata = { title: patternName };
export default function Patterns() {
  return (
    <Suspense fallback={<Loading />}>
      <PatternLibrary />
    </Suspense>
  );
}
