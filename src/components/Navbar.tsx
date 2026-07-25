'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isSessions = pathname === '/sessions'

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/60 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-6xl mx-auto px-4 h-[56px] flex items-center justify-between gap-4">
        {/* Brand / Taskbar left */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center text-white font-bold text-[15px] shadow-sm group-hover:shadow-md transition-shadow">
            K
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-[15px] tracking-tight text-slate-900 dark:text-slate-100">
              KEV UITS
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase text-slate-500 dark:text-slate-400">
              Student System
            </span>
          </div>
        </Link>

        {/* Taskbar center/right - navigation */}
        <nav className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-slate-800">
          <Link
            href="/"
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
              isHome
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Register
          </Link>
          <Link
            href="/sessions"
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
              isSessions
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Sessions
          </Link>
        </nav>

        {/* Status indicator - taskbar right */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="flex items-center gap-1.5 pl-2 pr-3 py-1 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Live</span>
          </div>
        </div>
      </div>
    </header>
  )
}
