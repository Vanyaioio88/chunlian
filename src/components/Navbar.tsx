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
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: "var(--nav-bg)",
        borderColor: "var(--nav-border)",
      }}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#D4A754]/50 shadow-xs transition-transform group-hover:scale-105"
            style={{
              backgroundColor: "var(--logo-bg)",
              color: "var(--logo-fg)",
            }}
          >
            <span
              className="text-base font-bold"
              style={{ fontFamily: "'AlimamaDaoLiTi', serif" }}
            >
              麦
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <h1
              className="text-base font-semibold tracking-wide sm:text-lg"
              style={{ color: "var(--hero-title)" }}
            >
              麦芽糖对联工作室
            </h1>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5">
          <Link
            href="/"
            data-active={pathname === "/"}
            className="nav-link inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium"
          >
            <Brush className="h-3.5 w-3.5" />
            <span>写对联</span>
          </Link>
          <Link
            href="/orders"
            aria-disabled="true"
            tabIndex={-1}
            className="pointer-events-none inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium opacity-45"
            style={{ color: "var(--nav-fg)" }}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>定制订单</span>
            {typeof orderCount === "number" && orderCount > 0 && (
              <span className="nav-badge ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] leading-none">
                {orderCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
