import Link from 'next/link'
import { Suspense } from 'react'
import StudentForm from '@/components/StudentForm'
import { ArrowRightIcon } from '@/components/Icons'

function FormFallback() {
  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-pulse">
      <div className="h-44 rounded-[20px] bg-slate-100 dark:bg-slate-800" />
      <div className="space-y-3">
        <div className="h-14 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="h-14 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="h-14 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="h-14 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="h-14 rounded-full bg-slate-100 dark:bg-slate-800" />
      </div>
      <div className="h-14 rounded-full bg-slate-200 dark:bg-slate-700" />
    </div>
  )
}

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-112px)] py-8 sm:py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-4xl sm:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white mb-3">
            Student Registration
          </h1>
          <p className="text-[14px] sm:text-[15px] text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Register students for face verification. Data will be synced for offline devices.
          </p>
        </div>

        <Suspense fallback={<FormFallback />}>
          <StudentForm />
        </Suspense>

        <div className="mt-10 text-center space-y-4">
          <Link
            href="/sessions"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-[13px] font-medium"
          >
            <span>View Sync Sessions</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">KEV Student Management System</p>
        </div>
      </div>
    </div>
  )
}
