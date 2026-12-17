import { toCanvas } from "html-to-image";

export type ImageFile = { name: string; blob: Blob };

/** 화면에 그려진 상세페이지 한 장을 보이는 그대로 JPG로 바꾼다. */
export async function pageToJpeg(page: HTMLElement): Promise<Blob> {
  const canvas = await toCanvas(page, {
    // 화면 배율과 상관없이 정해 둔 폭(860px) 그대로 저장한다.
    pixelRatio: 1,
    // 높이가 소수이면 맨 아래에 빈 줄이 생기므로 내림한다.
    height: Math.floor(parseFloat(getComputedStyle(page).height)),
    // 기기에 있는 글꼴만 쓰므로 글꼴을 내려받을 필요가 없다.
    skipFonts: true,
  });
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("이미지를 만들지 못했어요.")),
      "image/jpeg",
      0.95,
    );
  });
}

/** 파일을 차례로 내려받는다. 한꺼번에 시작하면 일부를 빠뜨리는 브라우저가 있어 간격을 둔다. */
export async function downloadFiles(files: ImageFile[]): Promise<void> {
  for (const { name, blob } of files) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}
