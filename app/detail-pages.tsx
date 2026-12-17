import { visibleFeatures, visibleSpecs, type Copy } from "@/lib/copy";
import type { Photo } from "@/lib/photo";

/** 저장할 이미지의 폭. 아래 글자 크기는 모두 이 폭을 기준으로, 휴대폰에서 줄어들어도 읽히게 정했다. */
export const PAGE_WIDTH = 860;

type Page = { id: string; title: string; content: React.ReactNode };

/** 상세페이지를 이루는 이미지 목록. 내용이 하나도 없는 장은 만들지 않는다. */
export function buildPages(copy: Copy, photo: Photo): Page[] {
  const pages: Page[] = [
    {
      id: "cover",
      title: "첫 화면",
      content: <CoverPage copy={copy} photo={photo} />,
    },
  ];
  if (visibleFeatures(copy).length > 0) {
    pages.push({
      id: "features",
      title: "특징",
      content: <FeaturesPage copy={copy} />,
    });
  }
  if (visibleSpecs(copy).length > 0) {
    pages.push({
      id: "specs",
      title: "상품 정보",
      content: <SpecsPage copy={copy} />,
    });
  }
  return pages;
}

function CoverPage({ copy, photo }: { copy: Copy; photo: Photo }) {
  return (
    <div className="bg-neutral-900 text-white">
      {/* 상품이 잘리거나 달라 보이지 않게, 사진은 원래 비율 그대로 보여 준다. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.dataUrl}
        width={photo.width}
        height={photo.height}
        alt=""
        className="block h-auto w-full"
      />
      <div className="px-[64px] pt-[72px] pb-[88px] whitespace-pre-wrap">
        {copy.name.trim() && (
          <p className="text-[36px] leading-[1.5] font-semibold text-neutral-300">
            {copy.name}
          </p>
        )}
        {copy.headline.trim() && (
          <p className="mt-[16px] text-[86px] leading-[1.22] font-extrabold tracking-[-0.03em] text-balance">
            {copy.headline}
          </p>
        )}
      </div>
    </div>
  );
}

function FeaturesPage({ copy }: { copy: Copy }) {
  return (
    <div className="bg-white px-[64px] pt-[88px] pb-[32px] text-neutral-900">
      {visibleFeatures(copy).map(({ title, body }, index) => (
        <div
          key={index}
          className="border-t-[8px] border-neutral-900 pt-[36px] pb-[72px] whitespace-pre-wrap"
        >
          {title.trim() && (
            <p className="text-[62px] leading-[1.28] font-extrabold tracking-[-0.03em]">
              {title}
            </p>
          )}
          {body.trim() && (
            <p className="mt-[20px] text-[37px] leading-[1.6] font-medium text-neutral-700">
              {body}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function SpecsPage({ copy }: { copy: Copy }) {
  return (
    <div className="bg-neutral-100 px-[64px] py-[88px] text-neutral-900">
      <p className="text-[62px] leading-[1.28] font-extrabold tracking-[-0.03em]">
        상품 정보
      </p>
      <div className="mt-[36px] border-t-[8px] border-neutral-900">
        {visibleSpecs(copy).map(({ label, value }, index) => (
          <div
            key={index}
            className="flex gap-[32px] border-b-2 border-neutral-300 py-[32px] text-[35px] leading-[1.5] whitespace-pre-wrap"
          >
            <p className="w-[200px] shrink-0 font-bold">{label}</p>
            <p className="min-w-0 flex-1 font-medium text-neutral-700">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
