"use server";

import { getPassword, grantAccess } from "@/lib/access";
import { isPassword } from "@/lib/password";

/** 비밀번호를 확인한다. 틀리면 보여 줄 안내를, 맞으면 빈 글을 돌려준다. */
export async function enter(_: string, formData: FormData): Promise<string> {
  const password = getPassword();
  if (!password) {
    return "아직 비밀번호가 설정되지 않았어요. 앱 관리자가 APP_PASSWORD를 10자 이상으로 설정해야 해요.";
  }
  const input = formData.get("password");
  if (typeof input !== "string" || !isPassword(input, password)) {
    // 여러 번 빠르게 넣어 맞히는 것을 늦춘다.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return "비밀번호가 맞지 않아요. 다시 확인해 주세요.";
  }
  await grantAccess(password);
  return "";
}
