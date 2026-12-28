import { Dashboard } from "@/modules/course/dashboard";
import { Bridge } from "@/components/bridge";

export default function Home() {
  return <Dashboard artwork={<Bridge />} />;
}
