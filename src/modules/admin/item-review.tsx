import { useState } from "react";
import { OriginalAnswer } from "@/components/original-answer";
import { useOriginal } from "@/components/use-original";
import { Rich } from "@/components/markdown";
import { QuestionDiagram } from "@/components/drawing";
import { useStudy } from "@/modules/study/provider";
import { reviewItem } from "@/modules/study/actions";
import { amendDraft, removeDraft } from "./actions";
import { difficultyLabels, questionTypeLabels, type Question } from "@/modules/content";
import type { LocalItem } from "@/data/snapshot";

const labels = {
  pending: "待审核",
  trial: "本机试用中",
  withdrawn: "已撤回",
  builtIn: "内置练习",
};

export function ItemReview({ item }: { item: LocalItem | { question: Question; status: "builtIn" } }) {
  const { question: q, status } = item;
  const original = useOriginal(status === "builtIn" ? q.id : undefined);
  const { change, catalog } = useStudy();
  const [checked, setChecked] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  function save() {
    try {
      const data: unknown = JSON.parse(input);
      change((s) => amendDraft(s, q.id, data));
      setInput("");
      setError("");
      setChecked(false);
    } catch (e) {
      setError(
        e instanceof SyntaxError ? "请检查 JSON 格式。" : e instanceof Error ? e.message : "保存失败。",
      );
    }
  }
  return (
    <details className="panel item">
      <summary>
        <span className="tag mr-3">{labels[status]}</span>
        {q.id} · {questionTypeLabels[q.type]}
      </summary>
      <p className="muted text-sm mb-3">
        {q.source} · v{q.version} · {difficultyLabels[q.difficulty]} ·{" "}
        {q.score == null ? "未标分值" : q.score + " 分"} ·{" "}
        {q.aiAssisted === true
          ? "AI 辅助"
          : q.aiAssisted === false
            ? "申报为人工编写"
            : "生成方式待核验"}
      </p>
      <p className="muted text-sm mb-3">
        关联知识点　
        {catalog.topics
          .filter((t) => q.topicIds.includes(t.id))
          .map((t) => t.title)
          .join("、")}
      </p>
      <div className="item-title">
        <Rich>{original?.stem ?? q.stem}</Rich>
      </div>
      <QuestionDiagram question={q} />
      {q.options.map((text, i) => (
        <div className="flex gap-3 items-baseline mt-2" key={i}>
          <b>{String.fromCharCode(65 + i)}</b>
          <Rich>{text}</Rich>
        </div>
      ))}
      {original ? (
        <OriginalAnswer original={original} />
      ) : (
        <div className="solution">
          <div>
            <strong>参考答案</strong>
            <Rich>{q.answer.join("、")}</Rich>
          </div>
          <div>
            <strong>解析</strong>
            <Rich>{q.explanation}</Rich>
          </div>
        </div>
      )}
      {status === "pending" && input !== "" ? (
        <div>
          <label className="field">
            编辑单题 JSON · 保留原编号
            <textarea
              className="!font-mono !text-sm"
              spellCheck={false}
              rows={12}
              value={input}
              onChange={(e) => setInput(e.target.value || " ")}
            />
          </label>
          {error && (
            <p className="notice mt-3" role="alert">
              {error}
            </p>
          )}
          <div className="actions mt-3">
            <button className="btn" onClick={save}>
              校验并保存草稿
            </button>
            <button
              className="btn secondary"
              onClick={() => {
                setInput("");
                setError("");
              }}
            >
              取消编辑
            </button>
          </div>
        </div>
      ) : status === "withdrawn" || status === "pending" ? (
        <>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-teal-700"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            已核对来源、使用权限、答案、适用条件及单位，允许在本机试用。
          </label>
          <div className="actions mt-4">
            <button
              className="btn"
              disabled={!checked}
              onClick={() => {
                change((s) => reviewItem(s, q.id, "trial"));
                setChecked(false);
              }}
            >
              通过并在本机试用
            </button>
            {status === "pending" && (
              <>
                <button className="btn secondary" onClick={() => setInput(JSON.stringify(q, null, 2))}>
                  编辑草稿
                </button>
                {deleting ? (
                  <>
                    <button className="text-link" onClick={() => change((s) => removeDraft(s, q.id))}>
                      确认删除此草稿
                    </button>
                    <button className="text-link" onClick={() => setDeleting(false)}>
                      取消
                    </button>
                  </>
                ) : (
                  <button className="text-link" onClick={() => setDeleting(true)}>
                    删除草稿
                  </button>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        status === "trial" && (
          <button
            className="btn secondary"
            onClick={() => change((s) => reviewItem(s, q.id, "withdrawn"))}
          >
            撤回试用
          </button>
        )
      )}
    </details>
  );
}
