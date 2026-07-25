import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface VerificationResultInput {
  indexNumber: string
  verified: boolean
  verifiedAt: string // ISO timestamp from client
  verifiedBy?: string
  confidence?: number
  metadata?: string
}

// POST /api/sync/results
// Bulk send verification results from external system
// Conflict resolution: latest verifiedAt timestamp wins
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, results } = body

    // Validate
    if (!results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: 'results array is required and must not be empty' },
        { status: 400 }
      )
    }

    // Verify session exists if provided
    let session = null
    if (sessionId) {
      session = await prisma.syncSession.findUnique({
        where: { id: sessionId },
      })
      if (!session) {
        return NextResponse.json(
          { error: 'Session not found' },
          { status: 404 }
        )
      }
    }

    // Process results with conflict resolution
    const processedResults = []
    const conflicts = []

    for (const r of results as VerificationResultInput[]) {
      // Validate required fields
      if (!r.indexNumber || r.verified === undefined || !r.verifiedAt) {
        continue // Skip invalid entries
      }

      const verifiedAt = new Date(r.verifiedAt)
      if (isNaN(verifiedAt.getTime())) {
        continue // Skip invalid timestamps
      }

      // Find student by index number
      const student = await prisma.student.findUnique({
        where: { indexNumber: r.indexNumber },
      })

      // Check for existing results for this student
      const existingResults = await prisma.verificationResult.findMany({
        where: { indexNumber: r.indexNumber },
        orderBy: { verifiedAt: 'desc' },
      })

      // Conflict resolution: only keep if this is newer than existing
      const latestExisting = existingResults[0]
      if (latestExisting && latestExisting.verifiedAt >= verifiedAt) {
        conflicts.push({
          indexNumber: r.indexNumber,
          reason: 'Older than existing verification',
          existingTime: latestExisting.verifiedAt,
          newTime: verifiedAt,
        })
        continue // Skip this result, existing is newer
      }

      // Create new result
      const result = await prisma.verificationResult.create({
        data: {
          indexNumber: r.indexNumber,
          verified: r.verified,
          verifiedAt: verifiedAt,
          verifiedBy: r.verifiedBy || null,
          confidence: r.confidence ?? null,
          metadata: r.metadata ?? null,
          sessionId: sessionId || null,
          studentId: student?.id || null,
        },
      })

      processedResults.push(result)
    }

    // Update session status if provided
    if (session) {
      await prisma.syncSession.update({
        where: { id: sessionId },
        data: { status: 'completed' },
      })
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${processedResults.length} results, ${conflicts.length} conflicts resolved`,
      processed: processedResults.length,
      conflicts: conflicts.length,
      data: processedResults,
      conflictDetails: conflicts,
    }, { status: 201 })
  } catch (error) {
    console.error('POST /api/sync/results error:', error)
    return NextResponse.json(
      { error: 'Failed to process verification results' },
      { status: 500 }
    )
  }
}
