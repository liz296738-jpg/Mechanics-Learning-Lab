"use client";

import { useState } from "react";
import { Download, FileUp } from "lucide-react";
import { useStudy } from "@/modules/study/provider";
import { stageQuestions } from "@/modules/study/actions";
import { Loading, PageHeading } from "@/components/ui";
import { ItemReview } from "./item-review";

const maxSize = 512 * 1024;

export function ContentDesk() {
  const { imports, ready, change, catalog } = useStudy();
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [view, setView] = useState<"imported" | "builtIn">("imported");

  function resetMessage() {
    setError("");
    setInfo("");
  }
  async function read(file: File) {
    resetMessage();
    if (file.size > maxSize) {
      setRaw("");
      setError("文件超过 512 KiB，请拆分后再导入。");
      return;
    }
    try {
      setRaw(await file.text());
    } catch {
      setError("无法读取该文件，请改用粘贴 JSON。");
    }
  }
  async function example() {
    resetMessage();
    try {
      const response = await fetch("/examples/questions.json");
      if (!response.ok) throw new Error();
      setRaw(await response.text());
    } catch {
      setError("示例暂时无法读取，请检查本地服务。");
    }
  }
  function submit() {
    resetMessage();
    try {
      if (new Blob([raw]).size > maxSize) throw new Error("文本超过 512 KiB，请拆分导入。");
      const data: unknown = JSON.parse(raw);
      change((s) => stageQuestions(s, data));
      setRaw("");
      setView("imported");
      setInfo("已加入待审核列表。请逐题检查，确认后才能在本机练习。");
    } catch (e) {
      setError(
        e instanceof SyntaxError
          ? "JSON 格式错误，请检查双引号、逗号和公式中的反斜杠。"
          : e instanceof Error
            ? e.message
            : "无法导入，请检查数据。",
      );
    }
  }
  if (!ready) return <Loading />;
  return (
    <>
      <PageHeading
        title="内容管理"
        subtitle="本机审核工作台 · 仅影响当前浏览器，未接入线上权限与发布系统。"
      />
      <section className="panel item mb-6">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-3">
          <h2>批量导入题目</h2>
          <a className="text-link" href="/examples/questions.json" download>
            <Download size={16} />
            下载 JSON 模板
          </a>
        </div>
        <p className="muted text-sm mb-4">
          每次最多 100 题、512 KiB。请勿录入私人信息和未获授权的原题。所有新题先进入待审核列表。
        </p>
        <textarea
          aria-label="题目 JSON"
          className="!font-mono !text-sm"
          spellCheck={false}
          rows={6}
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            resetMessage();
          }}
          placeholder="在这里粘贴 JSON，或载入示例查看字段…"
        />
        <div className="actions mt-4">
          <button className="btn" onClick={submit} disabled={!raw.trim()}>
            校验并导入
          </button>
          <label className="btn secondary cursor-pointer focus-within:outline-2">
            <FileUp size={16} />
            选择文件
            <input
              className="sr-only"
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void read(file);
              }}
            />
          </label>
          <button className="text-link" onClick={example}>
            载入示例
          </button>
        </div>
        {info && (
          <p className="accent mt-4 text-sm" role="status">
            {info}
          </p>
        )}
        {error && (
          <p className="notice mt-4" role="alert">
            {error}
          </p>
        )}
        <details className="mt-5 text-sm">
          <summary>查阅知识点编号</summary>
          <div className="data-list">
            {catalog.topics.map((t) => (
              <div key={t.id}>
                {t.title}
                <code>{t.id}</code>
              </div>
            ))}
          </div>
        </details>
      </section>
      <div className="tabs">
        <button aria-pressed={view === "imported"} onClick={() => setView("imported")}>
          导入与审核（{imports.length}）
        </button>
        <button aria-pressed={view === "builtIn"} onClick={() => setView("builtIn")}>
          内置演示（{catalog.questions.length}）
        </button>
      </div>
      <div className="stack">
        {view === "imported" ? (
          imports.length ? (
            imports.map((item) => <ItemReview key={item.question.id} item={item} />)
          ) : (
            <p className="panel item muted">暂无导入记录。可以载入示例，体验审核、试用和撤回。</p>
          )
        ) : (
          catalog.questions.map((q) => (
            <ItemReview key={q.id} item={{ question: q, status: "builtIn" }} />
          ))
        )}
      </div>
    </>
  );
}
