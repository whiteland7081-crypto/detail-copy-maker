/** 저장할 파일 이름. 번호를 두 자리로 앞에 붙여, 폴더에서 이름순으로 봐도 순서가 맞는다. */
export function imageFileName(index: number, title: string): string {
  const number = String(index + 1).padStart(2, "0");
  return `${number}_${title.replace(/\s+/g, "")}.jpg`;
}
