"use client";

import type { ChangeEvent } from "react";
import type { Photo } from "@/lib/photo";

type Props = {
  photo: Photo | null;
  loading: boolean;
  disabled: boolean;
  error: string;
  onSelect: (file: File) => void;
};

export default function PhotoUpload({
  photo,
  loading,
  disabled,
  error,
  onSelect,
}: Props) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    // 같은 파일을 다시 골라도 동작하도록 비운다.
    event.currentTarget.value = "";
    if (file) onSelect(file);
  }

  return (
    <section
      aria-labelledby="photo-title"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <h2 id="photo-title" className="text-lg font-bold">
        1. 상품 사진 올리기
      </h2>
      <p id="photo-guide" className="mt-1 text-sm leading-6 text-stone-600">
        상품만 나온 사진을 1장 올려 주세요. 사람 얼굴이나 고객 정보가 있는
        사진은 올리지 마세요.
      </p>

      {photo && (
        <figure className="mt-5">
          {/* 브라우저 안에서 만든 데이터라 next/image의 최적화 대상이 아니다. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.dataUrl}
            width={photo.width}
            height={photo.height}
            alt="올린 상품 사진"
            className="mx-auto h-auto max-h-[420px] w-auto max-w-full rounded-xl"
          />
          <figcaption className="mt-2 text-center text-sm break-all text-stone-500">
            {photo.name}
          </figcaption>
        </figure>
      )}

      <label
        className={`mt-5 flex cursor-pointer items-center justify-center rounded-xl text-base font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald-700 ${
          photo
            ? "min-h-12 border border-stone-300 hover:bg-stone-50"
            : "min-h-48 border-2 border-dashed border-stone-300 bg-stone-50 hover:border-emerald-700"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          aria-describedby="photo-guide"
          disabled={disabled}
          onChange={handleChange}
        />
        {loading
          ? "사진을 불러오는 중…"
          : photo
            ? "다른 사진으로 바꾸기"
            : "여기를 눌러 사진 고르기"}
      </label>

      {error && (
        <p role="alert" className="mt-3 text-sm leading-6 font-medium text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
