import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "상세페이지 만들기",
  description: "상품 사진 1장으로 상세페이지 문구와 이미지를 만들어요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
