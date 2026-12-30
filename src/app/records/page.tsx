"use client";

import { retired } from "@/modules/content/retired";
import { reviewHref } from "@/modules/practice/review-link";

import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import { Empty, Loading, PageHeading } from "@/components/ui";
import { Rich } from "@/components/markdown";
import { useStudy } from "@/modules/study/provider";
import { TransferProgress } from "@/modules/study/transfer";
import { stats } from "@/modules/learning";

export default function Records() {
  const { ready, learning, catalog, imports } = useStudy();
  if (!ready) return <Loading />;
  const { total, objective, correct, accuracy, pending } = stats(learning);
  const questions = new Map(
    [...catalog.questions, ...retired.values(), ...imports.map((i) => i.question)].map((q) => [q.id, q]),
  );
  const completed = catalog.topics.filter((t) => learning.completed.includes(t.id)).length;
  return (
    <>
      <PageHeading title="学习记录" subtitle="统计当前浏览器中的每次提交，重复练习单独计次。">
        <Link className="btn" href="/practice">
          开始练习
          <ArrowRight size={17} />
        </Link>
      </PageHeading>
      <section className="panel item">
        <h2>学习概览</h2>
        <div className="data-list mt-4">
          <div>
            已学知识点
            <strong>
              {completed} / {catalog.topics.length}
            </strong>
          </div>
          <div>
            累计答题<strong>{total} 次</strong>
          </div>
          <div>
            客观题正确率
            <strong>
              {accuracy === null ? "—" : accuracy + "%"}{" "}
              <small>
                （{correct} / {objective}）
              </small>
            </strong>
          </div>
          <div>
            待复习错题<strong>{pending} 道</strong>
          </div>
        </div>
        <div className="rule" />
        <h3>各知识点练习次数</h3>
        <div className="data-list mt-3 text-sm">
          {catalog.topics.map((t) => (
            <div key={t.id}>
              <Link className="text-link" href={"/topics/" + t.id}>
                {t.title}
              </Link>
              <small>
                {
                  learning.attempts.filter((a) => questions.get(a.questionId)?.topicIds.includes(t.id))
                    .length
                }{" "}
                次
              </small>
            </div>
          ))}
        </div>
        <p className="muted text-xs mt-4">
          一道题可关联多个知识点，累计答题只计一次。自评结果不计入客观题正确率。
        </p>
      </section>
      <h2 className="mt-7 mb-4">作答历史</h2>
      {!total ? (
        <Empty icon={History} title="还没有作答记录" href="/practice" action="开始练习" />
      ) : (
        <div className="stack">
          {[...learning.attempts].reverse().map((a) => {
            const result = a.correct ?? a.selfRated;
            return (
              <Link className="panel item record" key={a.id} href={reviewHref(a.id)}>
                <div className="min-w-0">
                  <Rich>{questions.get(a.questionId)?.stem ?? "题目版本不可用"}</Rich>
                  <small className="muted">
                    {new Date(a.at).toLocaleString("zh-CN", { hour12: false })} · v{a.questionVersion}
                  </small>
                </div>
                <span className={"tag" + (result === false ? " bad" : "")}>
                  {result === null
                    ? "待自评"
                    : (a.correct === null ? "自评" : "") + (result ? "正确" : "错误")}
                </span>
              </Link>
            );
          })}
        </div>
      )}
      <TransferProgress />
    </>
  );
}
