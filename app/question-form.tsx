"use client";

import { useEffect, useRef } from "react";
import { primaryButton } from "./styles";
import { MAX_ANSWER_LENGTH, type Question } from "@/lib/questions";

type Props = {
  questions: Question[];
  answers: Record<string, string>;
  /** AI가 쓰는 중이거나 문구가 나온 뒤에는 답을 잠근다. 화면의 답과 문구가 어긋나지 않게 한다. */
  locked: boolean;
  writing: boolean;
  onAnswer: (id: string, value: string) => void;
  onSubmit: () => void;
};

export default function QuestionForm({
  questions,
  answers,
  locked,
  writing,
  onAnswer,
  onSubmit,
}: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  const tooLong = questions.some(
    ({ id }) => (answers[id] ?? "").length > MAX_ANSWER_LENGTH,
  );

  // 질문이 나타나면 바로 보이도록 이동한다.
  useEffect(() => titleRef.current?.focus(), []);

  return (
    <section
      aria-labelledby="question-title"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <h2
        id="question-title"
        ref={titleRef}
        tabIndex={-1}
        className="scroll-mt-6 text-lg font-bold outline-none"
      >
        2. 질문에 답하기
      </h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        {questions.some(({ found }) => found)
          ? "사진 속 글자에서 읽은 내용은 미리 채워 두었어요. 나머지는 사진만으로 알 수 없는 내용이에요. "
          : "사진만으로 알 수 없는 내용이에요. "}
        모르는 것은 비워 두세요. 비운 내용은 문구에 쓰지 않아요.
      </p>

      <div className="mt-6 space-y-6">
        {questions.map(({ id, question, example, found }) => {
          const value = answers[id] ?? "";
          const over = value.length - MAX_ANSWER_LENGTH;
          return (
            <div key={id}>
              <label htmlFor={`answer-${id}`} className="block font-semibold">
                {question}
              </label>
              {found && !locked && (
                <p
                  id={`found-${id}`}
                  className="mt-1 text-sm font-medium text-emerald-800"
                >
                  사진에서 읽었어요. 실제 상품과 맞는지 확인해 주세요.
                </p>
              )}
              <textarea
                id={`answer-${id}`}
                rows={2}
                placeholder={locked ? "적지 않음" : example}
                value={value}
                readOnly={locked}
                aria-invalid={over > 0}
                aria-describedby={
                  over > 0
                    ? `over-${id}`
                    : found && !locked
                      ? `found-${id}`
                      : undefined
                }
                onChange={(event) => onAnswer(id, event.target.value)}
                className="mt-2 block w-full resize-y rounded-xl border border-stone-300 px-4 py-3 leading-6 placeholder:text-stone-500 read-only:bg-stone-100 focus:outline-2 focus:outline-emerald-700"
              />
              {over > 0 && (
                <p
                  id={`over-${id}`}
                  role="alert"
                  className="mt-2 text-sm font-medium text-red-700"
                >
                  {MAX_ANSWER_LENGTH}자까지 쓸 수 있어요. {over}자를 줄여 주세요.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {(!locked || writing) && (
        <>
          <button
            type="button"
            disabled={locked || tooLong}
            onClick={onSubmit}
            className={`mt-6 ${primaryButton}`}
          >
            {writing ? "AI가 문구를 쓰는 중…" : "답변 완료"}
          </button>
          <p role="status" className="mt-2 text-center text-sm text-stone-600">
            {writing ? "보통 10초쯤 걸려요. 화면을 닫지 마세요." : ""}
          </p>
        </>
      )}
    </section>
  );
}
