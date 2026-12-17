"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Copy } from "@/lib/copy";
import { imageFileName } from "@/lib/image-files";
import type { Photo } from "@/lib/photo";
import { downloadFiles, pageToJpeg, type ImageFile } from "@/lib/save-images";
import { buildPages, PAGE_WIDTH } from "./detail-pages";
import { primaryButton } from "./styles";

type Props = { copy: Copy; photo: Photo };

export default function Preview({ copy, photo }: Props) {
  const pages = buildPages(copy, photo);
  const listRef = useRef<HTMLOListElement>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  // 저장한 뒤 문구를 고치면 값이 달라져, 버튼이 다시 "저장"으로 돌아온다.
  const [savedCopy, setSavedCopy] = useState<Copy | null>(null);
  const saved = savedCopy === copy;

  async function save() {
    const elements =
      listRef.current?.querySelectorAll<HTMLElement>("[data-page]") ?? [];
    setSaving(true);
    setFailed(false);
    try {
      const files: ImageFile[] = [];
      for (const [index, element] of [...elements].entries()) {
        files.push({
          name: imageFileName(index, pages[index].title),
          blob: await pageToJpeg(element),
        });
      }
      await downloadFiles(files);
      setSavedCopy(copy);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="preview-title"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <h2 id="preview-title" className="text-lg font-bold">
        4. 상세페이지 미리보기
      </h2>
      <p className="mt-1 text-sm leading-6 text-stone-600">
        문구를 고치면 바로 바뀌어요. 이미지 {pages.length}장으로 나뉘어요.
      </p>
      <ol ref={listRef} className="mt-6 space-y-6">
        {pages.map(({ id, title, content }, index) => (
          <li key={id}>
            <p className="mb-2 text-sm font-semibold text-emerald-800">
              {index + 1}. {title}
            </p>
            <ScaledPage>{content}</ScaledPage>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className={`mt-8 ${primaryButton}`}
      >
        {saving
          ? "이미지를 만들고 있어요"
          : saved
            ? "저장했어요"
            : `이미지 ${pages.length}장 저장`}
      </button>
      <p className="mt-3 text-sm leading-6 text-stone-600">
        여러 파일을 내려받아도 되는지 물으면 &lsquo;허용&rsquo;을 눌러 주세요.
      </p>
      {failed && (
        <p role="alert" className="mt-3 text-sm leading-6 text-red-700">
          이미지를 저장하지 못했어요. 다시 한번 눌러 주세요.
        </p>
      )}
    </section>
  );
}

/** 실제 저장 크기(860px)로 그린 뒤 화면 폭에 맞게 줄여 보여 준다. 그래서 저장한 결과와 줄바꿈이 같다. */
function ScaledPage({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0, height: 0 });

  useEffect(() => {
    const frame = frameRef.current;
    const page = pageRef.current;
    if (!frame || !page) return;
    const observer = new ResizeObserver(() => {
      const scale = frame.clientWidth / PAGE_WIDTH;
      setSize({ scale, height: page.offsetHeight * scale });
    });
    observer.observe(frame);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="border border-stone-200">
      <div
        ref={frameRef}
        className="overflow-hidden"
        style={{ height: size.height }}
      >
        <div
          className="origin-top-left"
          style={{ width: PAGE_WIDTH, transform: `scale(${size.scale})` }}
        >
          <div ref={pageRef} data-page>{children}</div>
        </div>
      </div>
    </div>
  );
}
