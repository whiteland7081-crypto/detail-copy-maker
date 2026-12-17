import { Suspense } from "react";
import { hasAccess } from "@/lib/access";
import DetailMaker from "./detail-maker";
import PasswordForm from "./password-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <h1 className="text-2xl font-bold sm:text-3xl">상세페이지 만들기</h1>
        <p className="mt-2 leading-7 text-stone-600">
          상품 사진 1장으로 상세페이지 문구와 이미지를 만들어요.
        </p>
      </header>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </main>
  );
}

/** 비밀번호를 맞게 넣은 브라우저에만 앱을 보여 준다. */
async function Gate() {
  return (await hasAccess()) ? <DetailMaker /> : <PasswordForm />;
}
