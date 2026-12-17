import "server-only";
import { cookies } from "next/headers";
import { UserFacingError } from "./ai";
import { accessToken, isAccessToken, usablePassword } from "./password";

const COOKIE_NAME = "access";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export function getPassword(): string | null {
  return usablePassword(process.env.APP_PASSWORD);
}

/** 이 브라우저에서 비밀번호를 맞게 넣은 적이 있는지 본다. */
export async function hasAccess(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const password = getPassword();
  return Boolean(token && password && isAccessToken(token, password));
}

/** AI를 부르기 전에 반드시 거친다. 화면을 건너뛰고 주소로 바로 불러도 막는다. */
export async function requireAccess(): Promise<void> {
  if (!(await hasAccess())) {
    throw new UserFacingError(
      "비밀번호를 다시 넣어야 해요. 남겨 둘 내용을 복사한 뒤 화면을 새로고침해 주세요.",
      401,
    );
  }
}

export async function grantAccess(password: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, accessToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: THIRTY_DAYS,
  });
}
