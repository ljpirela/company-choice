import Link from "next/link";

export default function Navbar() {
  return (
    <header className="bg-[#2a2e35] border-b border-[#363a43] sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group outline-none">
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
              People &amp; Talent
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span className="hidden md:inline-flex items-center gap-1.5 bg-[#212429] border border-[#363a43] px-3 py-1.5 rounded-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Sede Zaragoza · Asistente de Dirección
          </span>
          <Link
            href="/"
            className="text-sm font-medium text-gray-300 hover:text-[#FF6A00] transition-colors"
          >
            Candidaturas
          </Link>
        </div>
      </div>
    </header>
  );
}