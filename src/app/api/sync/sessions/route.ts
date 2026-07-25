import { NextRequest, NextResponse } from 'next/server'
import { prisma, type SessionWithCount } from '@/lib/prisma'

type FormattedSession = {
  id: string
  indexFrom: number
  indexTo: number
  requestedAt: Date
  requestedBy: string | null
  deviceInfo: string | null
  status: string
  studentCount: number
  resultsCount: number
}

type SessionWhereInput = {
  status?: string
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limitParam = searchParams.get('limit')
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : 50
    const limit = Number.isNaN(parsedLimit) ? 50 : Math.min(Math.max(parsedLimit, 1), 100)

    const where: SessionWhereInput = {}
    if (status) {
      where.status = status
    }

    const sessions = (await prisma.syncSession.findMany({
      where,
      include: {
        _count: {
          select: { results: true },
        },
      },
      orderBy: { requestedAt: 'desc' },
      take: limit,
    })) as unknown as SessionWithCount[]

    const formattedSessions: FormattedSession[] = sessions.map((session) => ({
      id: session.id,
      indexFrom: session.indexFrom,
      indexTo: session.indexTo,
      requestedAt: session.requestedAt,
      requestedBy: session.requestedBy,
      deviceInfo: session.deviceInfo,
      status: session.status,
      studentCount: session.studentCount,
      resultsCount: session._count.results,
    }))

    return NextResponse.json({
      success: true,
      count: formattedSessions.length,
      data: formattedSessions,
    })
  } catch (error) {
    console.error('GET /api/sync/sessions error:', error)
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
  }
}
