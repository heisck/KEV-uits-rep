'use client'

/* eslint-disable react-hooks/set-state-in-effect -- data fetching requires setState in effect */

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftIcon, InboxIcon, PencilIcon, SearchIcon, UsersIcon } from '@/components/Icons'

interface SyncSession {
  id: string
  indexFrom: number
  indexTo: number
  requestedAt: string
  requestedBy: string | null
  deviceInfo: string | null
  status: string
  studentCount: number
  resultsCount: number
}

interface StudentRow {
  id: string
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
  imageUrl: string
  createdAt: string
}

type FilterStatus = 'all' | 'pending' | 'completed'
type MainView = 'sessions' | 'students'

export default function SessionsPage() {
  const router = useRouter()
  const [mainView, setMainView] = useState<MainView>('sessions')
  const [sessions, setSessions] = useState<SyncSession[]>([])
  const [students, setStudents] = useState<StudentRow[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [studentSearch, setStudentSearch] = useState<string>('')

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true)
      const url =
        filter === 'all' ? '/api/sync/sessions' : `/api/sync/sessions?status=${filter}`
      const response = await fetch(url)
      const data = (await response.json()) as {
        success: boolean
        data: SyncSession[]
      }
      if (data.success) {
        setSessions(data.data)
      }
    } catch (err) {
      console.error('Error fetching sessions:', err)
    } finally {
      setLoading(false)
    }
  }, [filter])

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true)
      const url = studentSearch
        ? `/api/students?search=${encodeURIComponent(studentSearch)}&limit=200`
        : '/api/students?limit=200'
      const response = await fetch(url)
      const data = (await response.json()) as {
        success: boolean
        data: StudentRow[]
      }
      if (data.success) {
        setStudents(data.data)
      }
    } catch (err) {
      console.error('Error fetching students:', err)
    } finally {
      setLoading(false)
    }
  }, [studentSearch])

  useEffect(() => {
    if (mainView === 'sessions') {
      void fetchSessions()
    } else {
      void fetchStudents()
    }
  }, [mainView, fetchSessions, fetchStudents])

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
      case 'pending':
        return 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
      case 'failed':
        return 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
    }
  }

  const handleEditStudent = (indexNumber: string) => {
    router.push(`/?edit=${encodeURIComponent(indexNumber)}`)
  }

  return (
    <div className="min-h-[calc(100vh-112px)] py-8 sm:py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            {mainView === 'sessions' ? 'Sync Sessions' : 'Students'}
          </h1>
          <p className="text-[13px] sm:text-[14px] text-slate-600 dark:text-slate-400">
            {mainView === 'sessions'
              ? 'Monitor bulk sync requests and verification results'
              : 'View and edit registered students'}
          </p>
        </div>

        {/* Main view switcher - Sessions vs Students */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setMainView('sessions')}
              className={`inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                mainView === 'sessions'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sessions
            </button>
            <button
              onClick={() => setMainView('students')}
              className={`inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                mainView === 'students'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UsersIcon className="w-4 h-4" />
              Students
            </button>
          </div>
        </div>

        {mainView === 'sessions' ? (
          <>
            <div className="flex justify-center mb-6">
              <div className="inline-flex p-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                    filter === 'pending'
                      ? 'bg-amber-500 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => setFilter('completed')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                    filter === 'completed'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600"></div>
                  <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">Loading sessions...</p>
                </div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-3">
                    <InboxIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                  </div>
                  <p className="text-[14px] font-medium text-slate-700 dark:text-slate-300">No sync sessions found</p>
                </div>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-white/60 dark:hover:bg-slate-800/40 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                        <h3 className="font-semibold text-[13px] text-slate-900 dark:text-white">
                          Index {session.indexFrom} – {session.indexTo}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${getStatusColor(session.status)}`}>
                          {session.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                        <span>Students: {session.studentCount}</span>
                        <span>Results: {session.resultsCount}</span>
                        <span>{new Date(session.requestedAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      {session.id.slice(0, 8)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            {/* Students search filter */}
            <div className="flex justify-center mb-6">
              <div className="relative w-full max-w-sm">
                <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-[16px] rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/30"
                />
              </div>
            </div>

            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="min-w-[640px] sm:min-w-0 px-4 sm:px-0">
                {/* Table header - no card, just border bottom */}
                <div className="hidden sm:grid grid-cols-[48px_1fr_120px_140px_120px_48px] gap-3 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <div>Photo</div>
                  <div>Name</div>
                  <div>Index</div>
                  <div>Student ID</div>
                  <div>NFC</div>
                  <div className="text-right">Edit</div>
                </div>

                {loading ? (
                  <div className="text-center py-16">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600"></div>
                    <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">Loading students...</p>
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-3">
                      <UsersIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                    </div>
                    <p className="text-[14px] font-medium text-slate-700 dark:text-slate-300">No students found</p>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1">Register students to see them here</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className="grid grid-cols-1 sm:grid-cols-[48px_1fr_120px_140px_120px_48px] gap-2 sm:gap-3 px-3 py-3 items-center hover:bg-white/70 dark:hover:bg-slate-800/50 rounded-xl transition-colors group"
                      >
                        <div className="hidden sm:block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={student.imageUrl}
                            alt={`${student.firstName} ${student.lastName}`}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                        </div>
                        <div className="flex items-center gap-3 sm:hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={student.imageUrl}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{student.indexNumber}</p>
                          </div>
                          <button
                            onClick={() => handleEditStudent(student.indexNumber)}
                            className="ml-auto w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                            title="Edit student"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="hidden sm:block min-w-0">
                          <p className="text-[13px] font-medium text-slate-900 dark:text-white truncate">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{student.nfcCode}</p>
                        </div>
                        <div className="hidden sm:block text-[12px] text-slate-600 dark:text-slate-400 font-mono truncate">
                          {student.indexNumber}
                        </div>
                        <div className="hidden sm:block text-[12px] text-slate-600 dark:text-slate-400 truncate">
                          {student.studentId}
                        </div>
                        <div className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                          {student.nfcCode.slice(0, 12)}
                        </div>
                        <div className="hidden sm:flex justify-end">
                          <button
                            onClick={() => handleEditStudent(student.indexNumber)}
                            className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                            title="Edit"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-[13px] font-medium"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Registration
          </Link>
        </div>
      </div>
    </div>
  )
}
