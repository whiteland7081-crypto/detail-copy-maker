/** 서버로 보낼 사진 데이터의 최대 글자 수. Vercel의 요청 한도(4.5MB)보다 작게 잡는다. */
export const MAX_PHOTO_CHARS = 4_000_000;

/**
 * 긴 변이 maxSide를 넘지 않도록 비율을 지켜 줄인 크기. 작은 사진은 키우지 않는다.
 * 아주 길쭉한 사진은 저장 이미지에서 흐려지지 않도록 폭을 minWidth까지 남긴다.
 */
export function fitPhoto(
  width: number,
  height: number,
  maxSide: number,
  minWidth: number,
) {
  const scale = Math.min(
    1,
    Math.max(maxSide / Math.max(width, height), minWidth / width),
  );
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** 휴대폰의 고효율 사진인지. 윈도우는 종류를 비워 보내기도 해서 파일 이름도 본다. */
export function isHeic(name: string, type: string) {
  return /hei[cf]/i.test(type) || /\.(heic|heif)$/i.test(name);
}

/** 화면에서 줄여 보낸 JPEG 데이터인지 */
export function isPhotoData(value: string) {
  return (
    value.length <= MAX_PHOTO_CHARS &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value)
  );
}
