import { Lesson } from "@/modules/course/lesson";
export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  return <Lesson id={(await params).id} />;
}
