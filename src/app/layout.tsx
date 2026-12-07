import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "麦芽糖 · 墨韵对联 — 隶楷春联在线书写与图片生成",
  description:
    "麦芽糖 · 墨韵对联，以隶书、楷书为魂的新春春联在线设计与生成工具，支持门扉实景预览、实时改字与高清图片导出。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/homepage-bg.jpg"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/door-jiangnan-snow.jpg"
          fetchPriority="high"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.css"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-[#B31B1B]/15 selection:text-[#8E1515]">
        {children}
      </body>
    </html>
  );
}
