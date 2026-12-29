import { Lesson } from "@/modules/course/lesson";
import { catalog } from "@/modules/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.topics.map(({ id }) => ({ id }));
}

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  return <Lesson id={(await params).id} />;
}
