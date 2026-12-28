import assert from "node:assert/strict";
import test from "node:test";
import { initialSnapshot } from "../src/data/snapshot";
import { amendDraft, removeDraft } from "../src/modules/admin/actions";
import { catalog } from "../src/modules/content";
import { reviewItem, stageQuestions } from "../src/modules/study/actions";

const draft = { ...catalog.questions[0], id: "custom-draft" };
const state = stageQuestions(initialSnapshot(), { schemaVersion: 1, questions: [draft] });

test("草稿可修改、删除，修改需要重新校验，不能换编号", () => {
  const edited = amendDraft(state, draft.id, { ...draft, explanation: "待人工校对" });
  assert.equal(edited.imports[0].question.explanation, "待人工校对");
  assert.equal(edited.imports[0].status, "pending");
  assert.throws(() => amendDraft(state, draft.id, { ...draft, answer: ["E"] }));
  assert.throws(() => amendDraft(state, draft.id, { ...draft, id: "new-id" }));
  assert.equal(removeDraft(edited, draft.id).imports.length, 0);
  assert.equal(state.imports.length, 1);
});
test("已试用或撤回的题目不能再作为草稿改动，历史版本不受影响", () => {
  const trial = reviewItem(state, draft.id, "trial");
  const withdrawn = reviewItem(trial, draft.id, "withdrawn");
  for (const snapshot of [trial, withdrawn]) {
    assert.throws(() => amendDraft(snapshot, draft.id, draft));
    assert.deepEqual(removeDraft(snapshot, draft.id), snapshot);
  }
});
