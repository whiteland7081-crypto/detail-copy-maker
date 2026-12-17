import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCopy, copyToText, splitAnswers } from "../lib/copy.ts";

const ask = (id, label) => ({ id, label, question: "", example: "" });
const questions = [ask("name", "상품 이름"), ask("q1", "소재"), ask("q2", "용량")];
const draft = { name: "초록색 머그컵", headline: "", features: [] };

test("비운 답은 상품 정보에서 빠지고, 모르는 정보로 넘어간다", () => {
  const answers = { name: "포레스트 머그", q1: "  \n", q2: " 350mL " };
  const { answered, unknown } = splitAnswers(questions, answers);

  assert.deepEqual(unknown, ["소재"]);
  const copy = buildCopy(draft, answered);
  assert.equal(copy.name, "포레스트 머그");
  assert.deepEqual(copy.specs, [{ label: "용량", value: "350mL" }]);
});

test("모두 비우면 상품 정보는 비고, 이름은 사진에서 보이는 것을 쓴다", () => {
  const { answered } = splitAnswers(questions, {});
  const copy = buildCopy(draft, answered);

  assert.equal(copy.name, "초록색 머그컵");
  assert.deepEqual(copy.specs, []);
});

test("복사한 글은 고친 그대로이고, 지운 칸은 빠진다", () => {
  const text = copyToText({
    name: "포레스트 머그",
    headline: "내가 고친 한 줄",
    features: [
      { title: "특징 하나", body: "첫 줄\n둘째 줄" },
      { title: "", body: " " },
    ],
    specs: [
      { label: "용량", value: "350mL" },
      { label: "소재", value: "" },
    ],
  });

  assert.equal(
    text,
    "포레스트 머그\n내가 고친 한 줄\n\n특징 하나\n첫 줄\n둘째 줄\n\n상품 정보\n- 용량: 350mL",
  );
});
