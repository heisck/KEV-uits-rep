import { NextRequest, NextResponse } from 'next/server'
import { prisma, type StudentBasic } from '@/lib/prisma'
import { faceReferenceUrl } from '@/lib/cloudinary'

interface SyncRequestBody {
  indexFrom: number | string
  indexTo: number | string
  requestedBy?: string
  deviceInfo?: string
}

/**
 * `faceUrl` is a downscaled, JPEG-normalized derivative of `imageUrl`, sized for
 * face recognition. Sending URLs instead of inlined base64 keeps this response
 * a few hundred KB at any roster size — the previous base64 payload exceeded
 * Vercel's 4.5 MB response cap past roughly two students.
 */
type StudentWithFaceRef = StudentBasic & {
  faceUrl: string
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SyncRequestBody
    const { indexFrom, indexTo, requestedBy, deviceInfo } = body

    if (indexFrom === undefined || indexTo === undefined) {
      return NextResponse.json(
        { error: 'indexFrom and indexTo are required' },
        { status: 400 }
      )
    }

    const from = typeof indexFrom === 'string' ? parseInt(indexFrom, 10) : indexFrom
    const to = typeof indexTo === 'string' ? parseInt(indexTo, 10) : indexTo

    if (Number.isNaN(from) || Number.isNaN(to) || from > to) {
      return NextResponse.json({ error: 'Invalid index range' }, { status: 400 })
    }

    const session = await prisma.syncSession.create({
      data: {
        indexFrom: from,
        indexTo: to,
        requestedBy: requestedBy ?? null,
        deviceInfo: deviceInfo ?? null,
        status: 'pending',
      },
    })

    const allStudents = (await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        indexNumber: true,
        studentId: true,
        nfcCode: true,
        imageUrl: true,
      },
    })) as unknown as StudentBasic[]

    const students = allStudents.filter((student) => {
      const num = parseInt(student.indexNumber, 10)
      return !Number.isNaN(num) && num >= from && num <= to
    })

    await prisma.syncSession.update({
      where: { id: session.id },
      data: { studentCount: students.length },
    })

    const studentsWithFaceRefs: StudentWithFaceRef[] = students.map((student) => ({
      ...student,
      faceUrl: faceReferenceUrl(student.imageUrl),
    }))

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      count: studentsWithFaceRefs.length,
      data: studentsWithFaceRefs,
    })
  } catch (error) {
    console.error('POST /api/sync/request error:', error)
    return NextResponse.json({ error: 'Failed to process sync request' }, { status: 500 })
  }
}
