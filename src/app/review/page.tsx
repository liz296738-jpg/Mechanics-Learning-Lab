import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { ReviewById } from "@/modules/practice/review";

export const metadata = { title: "答案解析" };

export default function ReviewPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ReviewById />
    </Suspense>
  );
}
