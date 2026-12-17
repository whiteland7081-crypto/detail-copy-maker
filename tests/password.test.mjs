import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accessToken,
  isAccessToken,
  isPassword,
  usablePassword,
} from "../lib/password.ts";

const right = "test-password-1";

test("비밀번호가 없거나 짧으면 쓸 수 없는 것으로 본다", () => {
  assert.equal(usablePassword(undefined), null);
  assert.equal(usablePassword("   "), null);
  assert.equal(usablePassword("short"), null);
  assert.equal(usablePassword(` ${right} `), right);
});

test("맞는 비밀번호만 통과하고, 비밀번호를 바꾸면 이전 표식은 막힌다", () => {
  assert.equal(isPassword(right, right), true);
  assert.equal(isPassword("test-password-2", right), false);
  assert.equal(isPassword("", right), false);

  const token = accessToken(right);
  assert.equal(token.includes(right), false);
  assert.equal(isAccessToken(token, right), true);
  assert.equal(isAccessToken(token, "new-password-1"), false);
  assert.equal(isAccessToken("가짜", right), false);
});
