import { createHmac, timingSafeEqual } from "node:crypto";

/** 짧은 비밀번호는 금방 맞힐 수 있어서 받지 않는다. */
export const MIN_PASSWORD_LENGTH = 10;

/** 설정한 비밀번호. 없거나 너무 짧으면 null이고, 이때는 아무도 들어올 수 없다. */
export function usablePassword(value: string | undefined): string | null {
  const password = value?.trim() ?? "";
  return password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

/**
 * 비밀번호를 맞힌 브라우저에 줄 표식. 비밀번호 자체는 담지 않는다.
 * 비밀번호를 바꾸면 값이 달라져 이전 표식은 모두 못 쓰게 된다.
 */
export function accessToken(password: string): string {
  return createHmac("sha256", password).update("my-app access v1").digest("hex");
}

export function isAccessToken(token: string, password: string): boolean {
  const given = Buffer.from(token);
  const expected = Buffer.from(accessToken(password));
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function isPassword(input: string, password: string): boolean {
  return isAccessToken(accessToken(input.trim()), password);
}
