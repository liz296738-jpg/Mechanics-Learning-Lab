import { Empty } from "@/components/ui";

export default function Missing() {
  return (
    <Empty title="找不到这个页面" text="链接可能已过期，请从首页重新选择。" href="/" action="回到首页" />
  );
}
