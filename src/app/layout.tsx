import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "麦芽糖春联工作室 · 隶楷春联图片生成与定制",
  description:
    "麦芽糖 (maltose.cc) 旗下以隶书、楷书为魂的新春春联设计与定制工作室，支持实时预览、高清图片导出及轻量定制下单。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col selection:bg-[#B31B1B]/15 selection:text-[#8E1515]">
        {children}
      </body>
    </html>
  );
}
