import { createElement } from "react";
import { notFound } from "next/navigation";
import { ContentDesk } from "@/modules/admin/desk";
export default function Admin() {
  if (process.env.NODE_ENV !== "development") notFound();
  return createElement(ContentDesk);
}
