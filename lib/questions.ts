export type Question = {
  id: string;
  /** 상품 정보 표에 쓸 짧은 이름 (예: 소재) */
  label: string;
  /** 운영자에게 보여 줄 질문 */
  question: string;
  /** 입력 칸에 흐리게 보여 줄 답변 예시 */
  example: string;
  /** 사진 속 글자에서 읽은 내용. 답변 칸에 미리 채우고 운영자가 확인한다. */
  found?: string;
};

/** AI가 사진 속 라벨이나 포장에서 읽은 정보 */
export type Printed = { label: string; value: string };

export const MAX_PRINTED = 5;
export const MAX_ASKED = 4;
/** 상품 이름 1개 + 읽은 정보 + 질문 */
export const MAX_QUESTIONS = 1 + MAX_PRINTED + MAX_ASKED;

/** 상품 이름은 모든 상품에 필요해서 AI에 맡기지 않고 항상 첫 번째로 묻는다. */
export const NAME_QUESTION: Question = {
  id: "name",
  label: "상품 이름",
  question: "상품 이름이 무엇인가요?",
  example: "쇼핑몰에 올릴 이름을 적어 주세요",
};

/** 상품 이름, 사진에서 읽은 정보, AI의 질문 순서로 놓고 번호를 매긴다. */
export function buildQuestions(
  asked: Omit<Question, "id" | "found">[],
  printed: Printed[],
): Question[] {
  return [
    NAME_QUESTION,
    ...printed
      .filter(({ label, value }) => label.trim() && value.trim())
      .map(({ label, value }, index) => ({
        id: `p${index + 1}`,
        label,
        question: label,
        example: "비우면 문구에 쓰지 않아요",
        found: value.trim(),
      })),
    ...asked.map((item, index) => ({ ...item, id: `q${index + 1}` })),
  ];
}

/** 사진에서 읽은 내용을 처음 답으로 넣는다. */
export function initialAnswers(questions: Question[]): Record<string, string> {
  return Object.fromEntries(
    questions.flatMap(({ id, found }) => (found ? [[id, found]] : [])),
  );
}

/** 답 하나의 최대 글자 수. 긴 사양도 들어가되, 넘으면 자르지 않고 알려 준다. */
export const MAX_ANSWER_LENGTH = 1000;
