import type { Copy } from "./copy";
import type { Photo } from "./photo";
import type { Question } from "./questions";

type Task = "photo" | "questions" | "copy";

/** 사진 → 질문 → 문구 → 이미지로 이어지는 진행 상태 */
export type Progress = {
  photo: Photo | null;
  questions: Question[] | null;
  answers: Record<string, string>;
  copy: Copy | null;
  /** 지금 하는 일. 한 번에 하나만 해서 두 상품의 정보가 섞이지 않게 한다. */
  busy: Task | null;
  error: { at: Task; message: string } | null;
};

export type Action =
  | { type: "start"; task: Task }
  | { type: "fail"; at: Task; message: string }
  | { type: "photoReady"; photo: Photo }
  | {
      type: "questionsReady";
      photo: Photo;
      questions: Question[];
      answers: Record<string, string>;
    }
  | { type: "answer"; id: string; value: string }
  | { type: "copyReady"; photo: Photo; copy: Copy }
  | { type: "editCopy"; copy: Copy };

export const initialProgress: Progress = {
  photo: null,
  questions: null,
  answers: {},
  copy: null,
  busy: null,
  error: null,
};

export function progressReducer(state: Progress, action: Action): Progress {
  switch (action.type) {
    case "start":
      return state.busy ? state : { ...state, busy: action.task, error: null };
    case "fail":
      return {
        ...state,
        busy: null,
        error: { at: action.at, message: action.message },
      };
    case "photoReady":
      // 사진이 바뀌면 이전 상품의 질문과 답은 쓰지 않는다.
      return { ...initialProgress, photo: action.photo };
    case "questionsReady":
      // 질문을 만든 사진이 지금 사진과 다르면 버린다.
      return action.photo === state.photo
        ? {
            ...state,
            busy: null,
            questions: action.questions,
            answers: action.answers,
          }
        : state;
    case "answer":
      return {
        ...state,
        answers: { ...state.answers, [action.id]: action.value },
      };
    case "copyReady":
      return action.photo === state.photo
        ? { ...state, busy: null, copy: action.copy }
        : state;
    case "editCopy":
      return { ...state, copy: action.copy };
  }
}
