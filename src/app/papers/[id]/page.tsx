import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { archive } from "@/modules/analysis/archive";
import { paperKey, paperSource, readPaper } from "@/modules/exams/published";
import { PaperSheet } from "@/modules/exams/paper-sheet";

export const dynamicParams = false;
export function generateStaticParams() {
  return archive.map((paper) => ({ id: paperKey(paper) }));
}

export default async function PaperPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paper = archive.find((row) => paperKey(row) === id);
  if (!paper) notFound();
  // Only catalog entries can select a file. The exported page includes every question.
  const json = await readFile(join(process.cwd(), "public", paperSource(paper)), "utf8");
  const volume = readPaper(paper, JSON.parse(json));
  return <PaperSheet paper={paper} volume={volume} />;
}
