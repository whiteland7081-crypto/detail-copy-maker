"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { copyToText, type Copy } from "@/lib/copy";
import { primaryButton } from "./styles";

type Props = {
  copy: Copy;
  onChange: (copy: Copy) => void;
};

const field =
  "block w-full min-w-0 field-sizing-content wrap-anywhere resize-y rounded-lg border border-stone-300 px-3 py-2 leading-7 focus:outline-2 focus:outline-emerald-700";
const groupTitle = "text-sm font-semibold text-emerald-800";

/** index번째 항목만 바꾼 새 목록 */
function replaceAt<T>(list: T[], index: number, change: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...change } : item));
}

export default function CopyEditor({ copy, onChange }: Props) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const text = copyToText(copy);
  // 복사한 뒤 문구를 고치면 다시 "전체 복사"로 돌아간다.
  const copied = copiedText === text;

  // 문구가 나타나면 바로 보이도록 이동한다.
  useEffect(() => titleRef.current?.focus(), []);

  async function handleCopy() {
    const ok = await copyText(text);
    setCopyFailed(!ok);
    if (ok) setCopiedText(text);
  }

  return (
    <section
      aria-labelledby="copy-title"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <h2
        id="copy-title"
        ref={titleRef}
        tabIndex={-1}
        className="scroll-mt-6 text-lg font-bold outline-none"
      >
        3. 문구 고치고 복사하기
      </h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        칸을 눌러 바로 고칠 수 있어요. 사실과 다른 내용이 없는지 꼭 읽어 보세요.
        내용을 지운 칸은 복사되지 않아요.
      </p>

      <fieldset className="mt-6 min-w-0 space-y-2">
        <legend className={`mb-2 ${groupTitle}`}>첫 화면</legend>
        <textarea
          aria-label="상품 이름"
          rows={1}
          value={copy.name}
          onChange={(event) => onChange({ ...copy, name: event.target.value })}
          className={field}
        />
        <textarea
          aria-label="첫 화면 한 줄"
          rows={1}
          value={copy.headline}
          onChange={(event) =>
            onChange({ ...copy, headline: event.target.value })
          }
          className={`${field} text-xl font-bold`}
        />
      </fieldset>

      {copy.features.map((feature, index) => (
        <fieldset key={index} className="mt-6 min-w-0 space-y-2">
          <legend className={`mb-2 ${groupTitle}`}>특징 {index + 1}</legend>
          <textarea
            aria-label={`특징 ${index + 1} 제목`}
            rows={1}
            value={feature.title}
            onChange={(event) =>
              onChange({
                ...copy,
                features: replaceAt(copy.features, index, {
                  title: event.target.value,
                }),
              })
            }
            className={`${field} font-bold`}
          />
          <textarea
            aria-label={`특징 ${index + 1} 설명`}
            rows={2}
            value={feature.body}
            onChange={(event) =>
              onChange({
                ...copy,
                features: replaceAt(copy.features, index, {
                  body: event.target.value,
                }),
              })
            }
            className={field}
          />
        </fieldset>
      ))}

      <fieldset className="mt-6 min-w-0 space-y-2">
        <legend className={`mb-2 ${groupTitle}`}>상품 정보</legend>
        {copy.specs.length === 0 && (
          <p className="text-sm text-stone-600">
            답을 적은 내용이 없어서 비어 있어요.
          </p>
        )}
        {copy.specs.map((spec, index) => (
          <div key={index} className="flex items-start gap-2">
            <div className="w-28 shrink-0">
              <textarea
                aria-label={`상품 정보 ${index + 1} 항목 이름`}
                rows={1}
                value={spec.label}
                onChange={(event) =>
                  onChange({
                    ...copy,
                    specs: replaceAt(copy.specs, index, {
                      label: event.target.value,
                    }),
                  })
                }
                className={`${field} font-semibold`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <textarea
                aria-label={`상품 정보 ${index + 1} 내용`}
                rows={1}
                value={spec.value}
                onChange={(event) =>
                  onChange({
                    ...copy,
                    specs: replaceAt(copy.specs, index, {
                      value: event.target.value,
                    }),
                  })
                }
                className={field}
              />
            </div>
          </div>
        ))}
      </fieldset>

      <button
        type="button"
        disabled={!text}
        onClick={handleCopy}
        className={`mt-8 ${primaryButton}`}
      >
        {copied ? "복사했어요" : "전체 복사"}
      </button>
      <p role="status" className="mt-2 text-center text-sm text-stone-600">
        {copied ? "쇼핑몰 글쓰기 화면에 붙여넣으세요." : ""}
      </p>
      {copyFailed && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          이 브라우저에서는 복사할 수 없어요. 크롬이나 사파리에서 열어 주세요.
        </p>
      )}
    </section>
  );
}
