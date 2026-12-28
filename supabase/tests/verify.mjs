import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

// All SQL below runs against this ephemeral database only.
const db = new PGlite();
const migrations = new URL("../migrations/", import.meta.url);
let assertions = 0;

async function count(table, expected, where = "true") {
  const { rows } = await db.query(`select count(*)::int as n from ${table} where ${where}`);
  assert.equal(rows[0].n, expected, `${table}, ${where}`);
  assertions++;
}

async function denied(sql, code = "42501", message) {
  await assert.rejects(db.exec(sql), { code, ...(message && { message }) });
  assertions++;
}

const uid = n => `'00000000-0000-0000-0000-${String(n).padStart(12, "0")}'`;
const [admin, reviewer, student, other] = [1, 2, 3, 4].map(uid);
const [source, point, question, paper, topicV, questionV, paperV, newerV, attempt] =
  [5, 6, 7, 8, 9, 10, 11, 12, 13].map(uid);
const setState = (id, state) =>
  `update content_versions set status = '${state}' where id = ${id}`;
const review = (id, by = reviewer) =>
  `insert into content_reviews (version_id, reviewer_id, decision, notes)
     values (${id}, ${by}, 'approved', 'Test fixture')`;
const signIn = id => db.exec(`set role authenticated; set request.jwt.claim.sub = ${id}`);

async function verify() {
  await db.exec(await readFile(new URL("./fixture.sql", import.meta.url), "utf8"));
  const files = (await readdir(migrations)).filter(name => name.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(await readFile(new URL(file, migrations), "utf8"));
    console.log("Applied", file);
  }
  await count("pg_tables", 0, "schemaname = 'public' and not rowsecurity");
  await db.exec(`
    set role service_role;
    insert into profiles values
      (${admin}, 'Author', 'admin'), (${reviewer}, 'Editor', 'reviewer'),
      (${student}, 'Learner', 'student'), (${other}, 'Peer', 'student');
    insert into schools (code, name) values ('test', 'Test');
    insert into study_projects (school_id, slug, name) select id, 'one', 'Project' from schools;
    insert into exam_subjects (project_id, code, name) select id, 'test', 'Subject' from study_projects;
    insert into courses (slug, name) values ('one', 'Course');
    insert into subject_courses select s.id, c.id from exam_subjects s cross join courses c;
    insert into chapters (course_id, slug, title, position) select id, 'one', 'Test', 1 from courses;

    insert into content_sources (id, citation, source_type) values (${source}, 'Test fixture', 'original');
    insert into content_items values
      (${point}, 'topic', 'knowledge'), (${question}, 'q', 'question'), (${paper}, 'paper', 'paper');
    insert into content_versions (id, item_id, kind, version_no, title, body_md, source_id, author_id) values
      (${topicV}, ${point}, 'knowledge', 1, 'K', 'Text', ${source}, ${admin}),
      (${questionV}, ${question}, 'question', 1, 'Q', 'Stem', ${source}, ${admin}),
      (${paperV}, ${paper}, 'paper', 1, 'P', 'Instructions', ${source}, ${admin}),
      (${newerV}, ${point}, 'knowledge', 2, 'K2', 'Draft', ${source}, ${admin});
    insert into knowledge_points (version_id, chapter_id, position, summary)
      select ${topicV}, id, 1, 'First' from chapters;
    insert into knowledge_points (version_id, chapter_id, position, summary)
      select ${newerV}, id, 1, 'Second' from chapters;
    insert into questions (version_id, question_type, difficulty, options, default_points)
      values (${questionV}, 'single', 'easy', '["a","b"]', 1);
    insert into question_knowledge_points (version_id, knowledge_id) values (${questionV}, ${point});
    insert into answers values (${questionV}, '["A"]', 'Explanation');
    insert into exam_papers (version_id, subject_id, exam_year)
      select ${paperV}, id, 2000 from exam_subjects;
    insert into paper_questions values (${paperV}, ${questionV}, 1, 2);
  `);
  await denied(`insert into question_knowledge_points (version_id, knowledge_id)
                values (${questionV}, ${paper})`, "23503");
  await denied(setState(topicV, "published"), "P0001", /Invalid transition/);
  await db.exec(setState(topicV, "in_review"));
  await denied(review(topicV, admin), "P0001", /different reviewer/);
  await denied(review(topicV, student), "P0001", /different reviewer/);
  await denied(setState(topicV, "published"), "P0001", /missing review/);
  await db.exec(review(topicV));
  await denied(setState(topicV, "published"), "P0001", /verified rights/);
  await db.exec(`update content_sources set rights = 'original'`);
  await db.exec(setState(topicV, "published"));

  await db.exec("set role anon");
  await count("content_items", 1);
  await count("knowledge_points", 1);
  await count("questions", 0);
  await denied("select author_id from content_versions");
  await denied("select * from answers");
  await denied("select * from attempts");
  await db.exec("set role service_role");
  for (const id of [paperV, questionV, newerV]) {
    await db.exec(setState(id, "in_review"));
    await db.exec(review(id));
  }
  await denied(setState(newerV, "published"), "23505");
  await denied(setState(paperV, "published"), "P0001", /published questions/);
  await db.exec(setState(questionV, "published"));
  await db.exec(setState(paperV, "published"));
  await denied(`update content_versions set body_md = 'Edited' where id = ${questionV}`, "P0001", /immutable/);
  await denied(`update answers set answer = '["B"]'`, "P0001", /Only draft/);
  await denied("delete from content_reviews");
  await db.exec(`
    insert into attempts (id, user_id, question_id, question_version_id, response, is_correct)
      values (${attempt}, ${student}, ${question}, ${questionV}, '["B"]', false);
    insert into mistakes (user_id, question_id, last_attempt_id)
      values (${student}, ${question}, ${attempt});
  `);
  await denied(`insert into mistakes (user_id, question_id, last_attempt_id)
                values (${other}, ${question}, ${attempt})`, "23503");

  await signIn(student);
  await count("profiles", 1);
  await count("content_versions", 3);
  await count("questions", 1);
  await count("question_knowledge_points", 1);
  await count("paper_questions", 1);
  await count("attempts", 1);
  await count("mistakes", 1);
  await denied("select * from answers");
  await denied("select * from content_reviews");
  await denied("update attempts set is_correct = true");
  await denied("update profiles set role = 'admin'");
  await denied(setState(questionV, "withdrawn"));
  await denied(`insert into favorites (user_id, question_id) values (${other}, ${question})`);
  await denied(`insert into favorites (user_id, question_id) values (${student}, ${point})`, "23503");
  await db.exec(`
    insert into favorites (user_id, question_id) values (${student}, ${question});
    insert into learning_progress (user_id, knowledge_id) values (${student}, ${point});
    update learning_progress set completed_at = now();
  `);
  await signIn(other);
  for (const table of ["attempts", "mistakes", "favorites", "learning_progress"]) {
    await count(table, 0);
  }
  await db.exec("delete from favorites; update learning_progress set completed_at = null");
  await signIn(student);
  await count("favorites", 1);
  await count("learning_progress", 1, "completed_at is not null");

  await db.exec("set role service_role");
  await db.exec(setState(topicV, "withdrawn"));
  await db.exec(setState(newerV, "published"));
  await signIn(student);
  await count("content_versions", 1, "version_no = 2");
  await count("question_knowledge_points", 1);
  await count("learning_progress", 1);
  await db.exec("set role service_role; update content_sources set rights = 'revoked'; set role anon");
  for (const table of ["content_versions", "content_items", "questions", "knowledge_points", "paper_questions"]) {
    await count(table, 0);
  }
  console.log(`Verified ${assertions} database assertions in memory.`);
}

try {
  await verify();
} finally {
  await db.close();
}
