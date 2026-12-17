import assert from "node:assert/strict";
import { test } from "node:test";
import { imageFileName } from "../lib/image-files.ts";

test("파일 이름은 01부터 순서대로 번호가 붙는다", () => {
  const names = ["첫 화면", "특징", "상품 정보"].map((title, index) =>
    imageFileName(index, title),
  );
  assert.deepEqual(names, ["01_첫화면.jpg", "02_특징.jpg", "03_상품정보.jpg"]);
  assert.deepEqual([...names].sort(), names);
});
