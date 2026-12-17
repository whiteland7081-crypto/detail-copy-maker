import type { Question } from "./questions";

/** 상세페이지에 들어갈 문구 전체 */
export type Copy = {
  name: string;
  headline: string;
  features: { title: string; body: string }[];
  specs: { label: string; value: string }[];
};

/** AI가 쓰는 부분. 상품 정보 표는 AI에 맡기지 않는다. */
export type Draft = Pick<Copy, "name" | "headline" | "features">;

/** 운영자가 답한 것과 비워 둔 것을 나눈다. 빈칸만 적은 답도 비운 것으로 본다. */
export function splitAnswers(
  questions: Question[],
  answers: Record<string, string>,
) {
  const answered: { id: string; label: string; value: string }[] = [];
  const unknown: string[] = [];
  for (const { id, label } of questions) {
    const value = (answers[id] ?? "").trim();
    if (value) answered.push({ id, label, value });
    else unknown.push(label);
  }
  return { answered, unknown };
}

/** 상품 정보는 운영자가 적은 답만 그대로 옮긴다. 그래서 지어낸 내용이 들어갈 수 없다. */
export function buildCopy(
  draft: Draft,
  answered: { id: string; label: string; value: string }[],
): Copy {
  return {
    name: answered.find((item) => item.id === "name")?.value ?? draft.name,
    headline: draft.headline,
    features: draft.features,
    specs: answered
      .filter((item) => item.id !== "name")
      .map(({ label, value }) => ({ label, value })),
  };
}

/** 쇼핑몰에 붙여넣을 글. 지운 칸은 빼고, 고친 내용은 그대로 쓴다. */
export function copyToText(copy: Copy): string {
  const lines = (...parts: string[]) =>
    parts.filter((part) => part.trim()).join("\n");
  const specs = visibleSpecs(copy).map(({ label, value }) =>
    label.trim() ? `- ${label}: ${value}` : `- ${value}`,
  );

  return [
    lines(copy.name, copy.headline),
    ...visibleFeatures(copy).map(({ title, body }) => lines(title, body)),
    specs.length > 0 ? ["상품 정보", ...specs].join("\n") : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** 제목과 설명을 모두 지운 특징은 뺀다. */
export function visibleFeatures(copy: Copy) {
  return copy.features.filter(({ title, body }) => title.trim() || body.trim());
}

/** 내용을 지운 항목은 상품 정보에서 뺀다. */
export function visibleSpecs(copy: Copy) {
  return copy.specs.filter(({ value }) => value.trim());
}
