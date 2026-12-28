import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { Grading } from "@/modules/grading/grading";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Grading />
    </Suspense>
  );
}
