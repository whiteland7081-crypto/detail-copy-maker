"use client";

import { useReducer } from "react";
import type { Copy } from "@/lib/copy";
import { readPhoto } from "@/lib/photo";
import { postJson } from "@/lib/post-json";
import { initialProgress, progressReducer } from "@/lib/progress";
import { initialAnswers, type Question } from "@/lib/questions";
import CopyEditor from "./copy-editor";
import PhotoUpload from "./photo-upload";
import Preview from "./preview";
import QuestionForm from "./question-form";
import { primaryButton } from "./styles";

function messageOf(cause: unknown) {
  return cause instanceof Error ? cause.message : "문제가 생겼어요.";
}

export default function DetailMaker() {
  const [state, dispatch] = useReducer(progressReducer, initialProgress);
  const { photo, questions, answers, copy, busy, error } = state;

  async function handleSelect(file: File) {
    if (busy) return;
    // 고친 문구가 실수로 사라지지 않게 먼저 묻는다.
    if (
      copy &&
      !window.confirm(
        "사진을 바꾸면 지금 만든 문구와 답변이 모두 지워져요. 바꿀까요?",
      )
    ) {
      return;
    }
    dispatch({ type: "start", task: "photo" });
    try {
      dispatch({ type: "photoReady", photo: await readPhoto(file) });
    } catch (cause) {
      dispatch({ type: "fail", at: "photo", message: messageOf(cause) });
    }
  }

  async function handleAsk() {
    if (!photo || busy) return;
    dispatch({ type: "start", task: "questions" });
    try {
      const result = await postJson<{ questions: Question[] }>(
        "/api/questions",
        { photo: photo.dataUrl },
      );
      dispatch({
        type: "questionsReady",
        photo,
        questions: result.questions,
        answers: initialAnswers(result.questions),
      });
    } catch (cause) {
      dispatch({ type: "fail", at: "questions", message: messageOf(cause) });
    }
  }

  async function handleWrite() {
    if (!photo || !questions || busy) return;
    dispatch({ type: "start", task: "copy" });
    try {
      const result = await postJson<{ copy: Copy }>("/api/copy", {
        photo: photo.dataUrl,
        questions,
        answers,
      });
      dispatch({ type: "copyReady", photo, copy: result.copy });
    } catch (cause) {
      dispatch({ type: "fail", at: "copy", message: messageOf(cause) });
    }
  }

  const asking = busy === "questions";

  return (
    <div className="space-y-6">
      <PhotoUpload
        photo={photo}
        loading={busy === "photo"}
        disabled={busy !== null}
        error={error?.at === "photo" ? error.message : ""}
        onSelect={handleSelect}
      />

      {photo && !questions && (
        <div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={handleAsk}
            className={primaryButton}
          >
            {asking ? "AI가 사진을 보는 중…" : "문구 생성"}
          </button>
          <p role="status" className="mt-2 text-center text-sm text-stone-600">
            {asking
              ? "보통 10초쯤 걸려요."
              : "누르면 사진이 OpenAI로 전송되고, AI가 필요한 것을 물어봐요."}
          </p>
        </div>
      )}

      {questions && (
        <QuestionForm
          questions={questions}
          answers={answers}
          locked={busy !== null || copy !== null}
          writing={busy === "copy"}
          onAnswer={(id, value) => dispatch({ type: "answer", id, value })}
          onSubmit={handleWrite}
        />
      )}

      {error && error.at !== "photo" && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {error.message}
        </p>
      )}

      {photo && copy && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <CopyEditor
            copy={copy}
            onChange={(next) => dispatch({ type: "editCopy", copy: next })}
          />
          <Preview copy={copy} photo={photo} />
        </div>
      )}
    </div>
  );
}
