import { NextRequest, NextResponse } from 'next/server'
import { prisma, type VerificationResultModel, type SyncSessionModel } from '@/lib/prisma'

interface VerificationResultInput {
  indexNumber: string
  verified: boolean
  verifiedAt: string
  verifiedBy?: string
  confidence?: number
  metadata?: string
}

interface SyncResultsBody {
  sessionId?: string
  results: VerificationResultInput[]
}

type ConflictDetail = {
  indexNumber: string
  reason: string
  existingTime: Date
  newTime: Date
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SyncResultsBody
    const { sessionId, results } = body

    if (!results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: 'results array is required and must not be empty' },
        { status: 400 }
      )
    }

    let session: SyncSessionModel | null = null
    if (sessionId) {
      const found = (await prisma.syncSession.findUnique({
        where: { id: sessionId },
      })) as unknown as SyncSessionModel | null

      if (!found) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 })
      }
      session = found
    }

    const processedResults: VerificationResultModel[] = []
    const conflicts: ConflictDetail[] = []

    for (const input of results) {
      if (!input.indexNumber || input.verified === undefined || !input.verifiedAt) {
        continue
      }

      const verifiedAt = new Date(input.verifiedAt)
      if (Number.isNaN(verifiedAt.getTime())) {
        continue
      }

      const student = (await prisma.student.findUnique({
        where: { indexNumber: input.indexNumber },
      })) as unknown as { id: string } | null

      const existingResults = (await prisma.verificationResult.findMany({
        where: { indexNumber: input.indexNumber },
        orderBy: { verifiedAt: 'desc' },
      })) as unknown as VerificationResultModel[]

      const latestExisting = existingResults[0]
      if (latestExisting && latestExisting.verifiedAt >= verifiedAt) {
        conflicts.push({
          indexNumber: input.indexNumber,
          reason: 'Older than existing verification',
          existingTime: latestExisting.verifiedAt,
          newTime: verifiedAt,
        })
        continue
      }

      const result = (await prisma.verificationResult.create({
        data: {
          indexNumber: input.indexNumber,
          verified: input.verified,
          verifiedAt,
          verifiedBy: input.verifiedBy ?? null,
          confidence: input.confidence ?? null,
          metadata: input.metadata ?? null,
          sessionId: sessionId ?? null,
          studentId: student?.id ?? null,
        },
      })) as unknown as VerificationResultModel

      processedResults.push(result)
    }

    if (session && sessionId) {
      await prisma.syncSession.update({
        where: { id: sessionId },
        data: { status: 'completed' },
      })
    }

    return NextResponse.json(
      {
        success: true,
        message: `Processed ${processedResults.length} results, ${conflicts.length} conflicts resolved`,
        processed: processedResults.length,
        conflicts: conflicts.length,
        data: processedResults,
        conflictDetails: conflicts,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/sync/results error:', error)
    return NextResponse.json(
      { error: 'Failed to process verification results' },
      { status: 500 }
    )
  }
}
