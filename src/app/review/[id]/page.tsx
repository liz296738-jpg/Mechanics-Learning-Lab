import { Review } from "@/modules/practice/review";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Review id={(await params).id} />;
}
