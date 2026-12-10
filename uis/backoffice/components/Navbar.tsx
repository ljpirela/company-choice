"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/incidents", label: "Análisis de Incidencias" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="bg-[#2a2e35] border-b border-[#363a43] sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 outline-none">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#FF6A00] to-orange-600 flex items-center justify-center shadow-lg shadow-[#FF6A00]/20">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white">
              Track<span className="text-[#FF6A00]">Flow</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold uppercase tracking-wider bg-[#FF6A00]/15 text-[#FF6A00] px-2.5 py-0.5 rounded-full border border-[#FF6A00]/30">
              Backoffice
            </span>
          </div>
        </Link>

        <nav aria-label="Menú principal" className="flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/30"
                    : "text-gray-300 hover:text-white hover:bg-[#212429]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}