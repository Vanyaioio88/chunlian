import Link from "next/link";

export function Navbar() {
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4A754]/60 shadow-xs transition-transform group-hover:scale-105"
            style={{
              background:
                "linear-gradient(145deg, #C32222 0%, #A91717 60%, #8E1212 100%)",
            }}
          >
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7"
              aria-hidden="true"
            >
              {/* 古印双线方框 */}
              <rect
                x="2.2"
                y="2.2"
                width="31.6"
                height="31.6"
                rx="4.8"
                stroke="#F2D28B"
                strokeOpacity="0.6"
                strokeWidth="1"
              />
              {/* 潇洒行笔墨韵弧线 */}
              <path
                d="M7.5 26.8C12.2 28.4 20.6 28.1 27.6 24.4"
                stroke="#F5D68E"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M11.8 29.4C15.8 30.1 21.4 29.5 25.4 27.6"
                stroke="#F5D68E"
                strokeOpacity="0.55"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              {/* 毛笔竹管笔杆 */}
              <path
                d="M27.4 7.6L16.2 18.8"
                stroke="#FDF2DC"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* 鎏金笔斗 */}
              <path
                d="M17.2 17.8L14.8 20.2"
                stroke="#F2D28B"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              {/* 饱墨毛笔笔锋 */}
              <path
                d="M14.4 20.6C12.3 21.1 10.6 22.8 9.6 25.4C12.2 24.4 13.9 22.7 14.4 20.6Z"
                fill="#FDF2DC"
              />
              {/* 笔端微金星点 */}
              <circle
                cx="28.2"
                cy="11.8"
                r="1.1"
                fill="#F5D68E"
                fillOpacity="0.85"
              />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <h1
              className="text-base font-semibold tracking-wide sm:text-lg"
              style={{ color: "var(--hero-title)" }}
            >
              麦芽糖 · 墨韵对联
            </h1>
          </div>
        </Link>
      </div>
    </header>
  );
}
