import { fitPhoto, isHeic, MAX_PHOTO_CHARS } from "./photo-rules";

/** 화면에서 선명하고 서버로 보내기에도 가벼운 크기 */
const MAX_SIDE = 1600;
/** 저장할 상세페이지 이미지의 폭 */
const MIN_WIDTH = 860;

export type Photo = {
  /** 화면 표시와 AI 전송에 함께 쓰는 JPEG 데이터 */
  dataUrl: string;
  width: number;
  height: number;
  name: string;
};

/** 고른 파일을 읽어 용량을 줄인다. 브라우저 안에서만 처리하고 어디에도 보내지 않는다. */
export async function readPhoto(file: File): Promise<Photo> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      isHeic(file.name, file.type)
        ? "휴대폰의 고효율(HEIC) 사진은 이 브라우저에서 열 수 없어요. PC의 사진 앱에서 JPG로 저장한 뒤 올려 주세요. 아이폰은 설정 → 카메라 → 포맷에서 ‘높은 호환성’을 고르면 다음부터 JPG로 찍혀요."
        : "이 파일은 사진으로 열 수 없어요. JPG나 PNG 사진으로 다시 올려 주세요.",
    );
  }

  try {
    const { width, height } = fitPhoto(
      bitmap.width,
      bitmap.height,
      MAX_SIDE,
      MIN_WIDTH,
    );
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("사진을 처리하지 못했어요. 새로고침한 뒤 다시 해 주세요.");
    }
    // JPEG에는 투명 배경이 없어서, 배경이 투명한 사진은 흰 바탕에 올린다.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    return { dataUrl: toJpeg(canvas), width, height, name: file.name };
  } finally {
    bitmap.close();
  }
}

/** 보낼 수 있는 용량이 될 때까지 화질을 조금씩 낮춘다. 보통은 첫 번째에서 끝난다. */
function toJpeg(canvas: HTMLCanvasElement) {
  for (const quality of [0.88, 0.75, 0.6]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length <= MAX_PHOTO_CHARS) return dataUrl;
  }
  throw new Error("사진이 너무 길거나 커요. 상품 부분만 잘라서 올려 주세요.");
}
