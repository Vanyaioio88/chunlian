"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brush, ClipboardList } from "lucide-react";

interface NavbarProps {
  orderCount?: number;
}

export function Navbar({ orderCount }: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5D8C5]/80 bg-[#FAF5EC]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#D4A754]/50 bg-[#B31B1B] text-[#FDF2DC] shadow-xs transition-transform group-hover:scale-105">
            <span
              className="text-base font-bold"
              style={{ fontFamily: "'AlimamaDaoLiTi', serif" }}
            >
              麦
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-base font-semibold tracking-wide text-[#1F1A17] sm:text-lg">
              麦芽糖春联工作室
            </h1>
            <span className="hidden text-xs text-[#8C7A68] sm:inline">
              maltose.cc
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-[#B31B1B] text-[#FFF8EE] shadow-xs"
                : "text-[#5C4E43] hover:bg-[#EFE5D4]"
            }`}
          >
            <Brush className="h-3.5 w-3.5" />
            <span>春联工坊</span>
          </Link>
          <Link
            href="/orders"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              pathname.startsWith("/orders")
                ? "bg-[#B31B1B] text-[#FFF8EE] shadow-xs"
                : "text-[#5C4E43] hover:bg-[#EFE5D4]"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>定制订单</span>
            {typeof orderCount === "number" && orderCount > 0 && (
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                  pathname.startsWith("/orders")
                    ? "bg-[#FFF8EE]/20 text-white"
                    : "bg-[#B31B1B]/12 text-[#B31B1B]"
                }`}
              >
                {orderCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
