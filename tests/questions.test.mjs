import assert from "node:assert/strict";
import { test } from "node:test";
import { buildQuestions, initialAnswers } from "../lib/questions.ts";

test("상품 이름을 항상 먼저 묻고, 질문마다 번호가 다르다", () => {
  const ai = { label: "소재", question: "소재는?", example: "예: 면" };
  const questions = buildQuestions([ai, { ...ai, label: "크기" }], []);

  assert.equal(questions[0].label, "상품 이름");
  assert.deepEqual(questions.map((q) => q.label).slice(1), ["소재", "크기"]);
  assert.equal(new Set(questions.map((q) => q.id)).size, 3);
});

test("사진에서 읽은 내용만 답변 칸에 미리 채운다", () => {
  const questions = buildQuestions(
    [{ label: "맛", question: "맛은?", example: "" }],
    [
      { label: "용량", value: "200g" },
      { label: "원재료", value: " " },
    ],
  );

  assert.deepEqual(questions.map((q) => q.label), ["상품 이름", "용량", "맛"]);
  assert.deepEqual(initialAnswers(questions), { p1: "200g" });
});
