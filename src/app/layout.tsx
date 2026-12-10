import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: "麦芽糖 · 墨韵对联 — 隶楷春联在线书写与图片生成",
  description:
    "麦芽糖 · 墨韵对联，以隶书、楷书为魂的新春春联在线设计与生成工具，支持门扉实景预览、繁简切换、手机壁纸与高清图片导出。",
  openGraph: {
    title: "麦芽糖 · 墨韵对联 — 把年味，写进红纸里",
    description:
      "挑一副好联，选楷隶行书与洒金宣纸，实时预览门扉实景并一键生成高清春联图与 9:16 手机锁屏壁纸。",
    siteName: "麦芽糖 · 墨韵对联",
    locale: "zh_CN",
    type: "website",
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "麦芽糖 · 墨韵对联 — 江南瑞雪门扉春联",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "麦芽糖 · 墨韵对联 — 把年味，写进红纸里",
    description:
      "挑一副好联，选楷隶行书与洒金宣纸，一键生成高清春联图与 9:16 手机壁纸。",
    images: ["/images/og-cover.jpg"],
  },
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
          href="/images/homepage-bg.webp"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/door-jiangnan-snow.webp"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/fonts/LXGWWenKaiGBLite-core.woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-[#B31B1B]/15 selection:text-[#8E1515]">
        {children}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "e973023ef7e747d494685780dd419f47"}'
        />
      </body>
    </html>
  );
}
