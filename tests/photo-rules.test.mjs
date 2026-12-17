import assert from "node:assert/strict";
import { test } from "node:test";
import {
  fitPhoto,
  isHeic,
  isPhotoData,
  MAX_PHOTO_CHARS,
} from "../lib/photo-rules.ts";

test("큰 사진은 비율을 지켜 줄이고, 작은 사진은 키우지 않는다", () => {
  assert.deepEqual(fitPhoto(4000, 3000, 1600, 860), { width: 1600, height: 1200 });
  assert.deepEqual(fitPhoto(800, 600, 1600, 860), { width: 800, height: 600 });
});

test("아주 길쭉한 사진도 저장 이미지 폭은 남긴다", () => {
  assert.equal(fitPhoto(1080, 2340, 1600, 860).width, 860);
});

test("휴대폰의 HEIC 사진을 알아본다", () => {
  assert.ok(isHeic("IMG_0001.HEIC", ""));
  assert.ok(isHeic("photo", "image/heif"));
  assert.ok(!isHeic("photo.jpg", "image/jpeg"));
});

test("JPEG가 아니거나 너무 큰 사진 데이터는 받지 않는다", () => {
  const start = "data:image/jpeg;base64,";
  assert.ok(isPhotoData(`${start}AAAA`));
  assert.ok(!isPhotoData("https://example.com/a.jpg"));
  assert.ok(!isPhotoData("data:image/png;base64,AAAA"));
  assert.ok(!isPhotoData(start + "A".repeat(MAX_PHOTO_CHARS)));
});
