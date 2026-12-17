import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";

const MODEL = "gpt-6.2-sol";

/** 화면에 그대로 보여 줘도 되는 오류 */
export class UserFacingError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** 사진과 글을 보내고, 정해진 모양(schema)의 답을 받는다. */
export async function askAI<T extends z.ZodType>(options: {
  instructions: string;
  photo: string;
  text: string;
  schema: T;
}): Promise<z.infer<T>> {
  const client = new OpenAI({ timeout: 55_000, maxRetries: 0 });
  const response = await client.responses.parse({
    model: MODEL,
    instructions: options.instructions,
    input: [
      {
        role: "user",
        content: [
          { type: "input_image", image_url: options.photo, detail: "auto" },
          { type: "input_text", text: options.text },
        ],
      },
    ],
    reasoning: { effort: "low" },
    text: { format: zodTextFormat(options.schema, "result") },
    max_output_tokens: 8000,
    store: false, // 사진과 답변을 OpenAI의 응답 보관함에 남기지 않는다.
  });

  if (response.status !== "completed" || !response.output_parsed) {
    throw new UserFacingError(
      "AI가 답을 완성하지 못했어요. 다시 시도하거나 다른 사진으로 해 주세요.",
      502,
    );
  }
  return response.output_parsed as z.infer<T>;
}

/** 오류를 쉬운 안내로 바꾼다. 키가 섞일 수 있는 원문은 기록하지 않고 종류만 남긴다. */
export function errorResponse(error: unknown): Response {
  if (error instanceof UserFacingError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof OpenAI.APIError) {
    console.error("[openai]", error.status, error.code, error.type);
  } else {
    console.error("[ai]", error instanceof Error ? error.name : "unknown");
  }
  return Response.json({ error: describe(error) }, { status: 502 });
}

function describe(error: unknown): string {
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return "AI의 답이 너무 늦어지고 있어요. 다시 시도해 주세요.";
  }
  if (error instanceof OpenAI.APIConnectionError) {
    return "AI에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
  }
  if (error instanceof OpenAI.RateLimitError) {
    return error.code === "insufficient_quota"
      ? "지금은 AI를 쓸 수 없어요. 앱 관리자가 OpenAI 잔액과 사용 한도를 확인해야 해요."
      : "요청이 잠시 몰렸어요. 1분 뒤에 다시 시도해 주세요.";
  }
  if (
    error instanceof OpenAI.AuthenticationError ||
    error instanceof OpenAI.PermissionDeniedError ||
    (error instanceof OpenAI.OpenAIError && !(error instanceof OpenAI.APIError))
  ) {
    return "지금은 AI를 쓸 수 없어요. 앱 관리자가 OpenAI 키 설정을 확인해야 해요.";
  }
  return "문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.";
}
