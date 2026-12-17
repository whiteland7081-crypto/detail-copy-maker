"use client";

import { useActionState } from "react";
import { enter } from "./actions";
import { primaryButton } from "./styles";

export default function PasswordForm() {
  const [error, formAction, pending] = useActionState(enter, "");

  return (
    <form
      action={formAction}
      className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <label htmlFor="password" className="block text-lg font-bold">
        비밀번호
      </label>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        한 번 맞게 넣으면 이 기기에서는 30일 동안 묻지 않아요.
      </p>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={error !== ""}
        aria-describedby={error ? "password-error" : undefined}
        className="mt-4 block w-full rounded-xl border border-stone-300 px-4 py-3 leading-6 focus:outline-2 focus:outline-emerald-700"
      />
      {error && (
        <p
          id="password-error"
          role="alert"
          className="mt-2 text-sm leading-6 font-medium text-red-700"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={`mt-4 ${primaryButton}`}
      >
        {pending ? "확인하고 있어요" : "들어가기"}
      </button>
    </form>
  );
}
