import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/sync/sessions
// List all sync sessions with their status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {}
    if (status) {
      where.status = status
    }

    const sessions = await prisma.syncSession.findMany({
      where,
      include: {
        _count: {
          select: { results: true },
        },
      },
      orderBy: { requestedAt: 'desc' },
      take: limit,
    })

    // Format sessions with additional info
    const formattedSessions = sessions.map(
      (session: {
        id: string
        indexFrom: number
        indexTo: number
        requestedAt: Date
        requestedBy: string | null
        deviceInfo: string | null
        status: string
        studentCount: number
        _count: { results: number }
      }) => ({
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
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    )
  }
}
