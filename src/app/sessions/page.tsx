'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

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
    // Data fetching is a valid use case for setState in effect
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchSessions()
  }, [fetchSessions])

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Sync Sessions</h1>
          <p className="text-gray-600">Monitor bulk sync requests and verification results</p>
        </div>

        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-full p-1 shadow-md">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === 'pending' ? 'bg-yellow-500 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === 'completed' ? 'bg-green-600 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No sync sessions found</div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="border border-gray-200 rounded-2xl p-5 hover:border-blue-300 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          Index {session.indexFrom} - {session.indexTo}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            session.status
                          )}`}
                        >
                          {session.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">Students:</span> {session.studentCount}
                          {' | '}
                          <span className="font-medium">Results:</span> {session.resultsCount}
                        </p>
                        <p>
                          <span className="font-medium">Requested:</span>{' '}
                          {new Date(session.requestedAt).toLocaleString()}
                        </p>
                        {session.requestedBy && (
                          <p>
                            <span className="font-medium">By:</span> {session.requestedBy}
                          </p>
                        )}
                        {session.deviceInfo && (
                          <p className="text-xs text-gray-500">
                            <span className="font-medium">Device:</span> {session.deviceInfo}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 font-mono">
                      {session.id.slice(0, 8)}...
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
          >
            ← Back to Registration
          </Link>
        </div>
      </div>
    </div>
  )
}
