import assert from "node:assert/strict";
import { test } from "node:test";
import { initialProgress, progressReducer } from "../lib/progress.ts";

const cup = { dataUrl: "cup", width: 1, height: 1, name: "cup.jpg" };
const bag = { dataUrl: "bag", width: 1, height: 1, name: "bag.jpg" };
const questions = [{ id: "q1", label: "소재", question: "소재는?", example: "" }];
const run = (...actions) => actions.reduce(progressReducer, initialProgress);

test("사진을 불러오는 동안에는 질문 만들기를 시작하지 않는다", () => {
  const state = run(
    { type: "photoReady", photo: cup },
    { type: "start", task: "photo" },
    { type: "start", task: "questions" },
  );
  assert.equal(state.busy, "photo");
});

test("이전 사진으로 만든 질문은 새 사진에 붙지 않는다", () => {
  const state = run(
    { type: "photoReady", photo: cup },
    { type: "photoReady", photo: bag },
    { type: "questionsReady", photo: cup, questions, answers: {} },
  );
  assert.equal(state.questions, null);
});

test("사진을 바꾸면 이전 질문과 답을 지운다", () => {
  const state = run(
    { type: "photoReady", photo: cup },
    { type: "questionsReady", photo: cup, questions, answers: {} },
    { type: "answer", id: "q1", value: "도자기" },
    { type: "photoReady", photo: bag },
  );
  assert.equal(state.questions, null);
  assert.deepEqual(state.answers, {});
});
