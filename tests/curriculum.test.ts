import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/modules/content";

test("逐页覆盖导学、11 章、附录与综合复习，每页有关联拓展练习和详细解析", () => {
  const { topics, questions, chapters } = catalog;
  assert.deepEqual(
    topics.map((t) => t.page),
    Array.from({ length: 64 }, (_, i) => i + 3),
  );
  assert.equal(chapters.length, 15);
  assert.equal(questions.filter((q) => q.id.startsWith("select-base-")).length, 6);
  assert.equal(
    questions.filter((q) => q.id.startsWith("select-") && !q.id.startsWith("select-base-")).length,
    30,
  );
  assert.equal(questions.length, 340);
  for (const t of topics) {
    assert.ok(t.steps.length >= 2 && t.body.length > 60, t.id);
    const drills = questions.filter((q) => q.id.startsWith("select-") && q.topicIds.includes(t.id));
    assert.ok(drills.length, t.id);
    for (const drill of drills) {
      assert.notEqual(drill.stem, t.example);
      assert.ok(drill.explanation.length >= 40 && drill.answer[0].length > 0, t.id);
    }
    assert.ok(t.source.includes("第 " + t.page + " 页"));
  }
});
