import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { Practice } from "@/modules/practice/practice";
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Practice />
    </Suspense>
  );
}
