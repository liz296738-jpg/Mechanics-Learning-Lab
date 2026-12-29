import { redirect } from "next/navigation";
import { reviewHref } from "@/modules/practice/review-link";

// Existing links from the Node deployment can still open the same local record.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  redirect(reviewHref((await params).id));
}
