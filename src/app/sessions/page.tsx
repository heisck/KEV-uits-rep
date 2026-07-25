'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeftIcon, InboxIcon } from '@/components/Icons'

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

type FilterStatus = 'all' | 'pending' | 'completed' | 'failed'

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SyncSession[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [filter, setFilter] = useState<FilterStatus>('all')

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSessions()
  }, [fetchSessions])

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

  return (
    <div className="min-h-[calc(100vh-112px)] py-8 sm:py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            Sync Sessions
          </h1>
          <p className="text-[13px] sm:text-[14px] text-slate-600 dark:text-slate-400">
            Monitor bulk sync requests and verification results
          </p>
        </div>

        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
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

        {/* No outer card - clean list directly on background */}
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
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1">
                Sessions will appear here after bulk requests
              </p>
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 px-1 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-white/60 dark:hover:bg-slate-800/40 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl transition-colors"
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
                    {session.requestedBy && <span>By {session.requestedBy}</span>}
                  </div>
                  {session.deviceInfo && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 truncate max-w-[320px]">
                      {session.deviceInfo}
                    </p>
                  )}
                </div>
                <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                  {session.id.slice(0, 8)}
                </div>
              </div>
            ))
          )}
        </div>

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
