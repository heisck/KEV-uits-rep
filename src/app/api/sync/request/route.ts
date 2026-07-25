import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { imageToBase64 } from '@/lib/cloudinary'

// POST /api/sync/request
// Bulk request student data by index number range
// Returns student info + images as base64 for offline caching
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { indexFrom, indexTo, requestedBy, deviceInfo } = body

    // Validate
    if (indexFrom === undefined || indexTo === undefined) {
      return NextResponse.json(
        { error: 'indexFrom and indexTo are required' },
        { status: 400 }
      )
    }

    const from = parseInt(indexFrom)
    const to = parseInt(indexTo)

    if (isNaN(from) || isNaN(to) || from > to) {
      return NextResponse.json(
        { error: 'Invalid index range' },
        { status: 400 }
      )
    }

    // Create sync session
    const session = await prisma.syncSession.create({
      data: {
        indexFrom: from,
        indexTo: to,
        requestedBy: requestedBy || null,
        deviceInfo: deviceInfo || null,
        status: 'pending',
      },
    })

    // Fetch all students and filter by numeric range
    const allStudents = await prisma.student.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        indexNumber: true,
        studentId: true,
        nfcCode: true,
        imageUrl: true,
      },
    })

    const students = allStudents.filter((s: { indexNumber: string }) => {
      const num = parseInt(s.indexNumber)
      return !isNaN(num) && num >= from && num <= to
    })

    // Update session with student count
    await prisma.syncSession.update({
      where: { id: session.id },
      data: { studentCount: students.length },
    })

    // Convert images to base64 for offline use
    const studentsWithImages = await Promise.all(
      students.map(
        async (student: {
          id: string
          firstName: string
          lastName: string
          indexNumber: string
          studentId: string
          nfcCode: string
          imageUrl: string
        }) => {
        const imageBase64 = await imageToBase64(student.imageUrl)
        return {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          indexNumber: student.indexNumber,
          studentId: student.studentId,
          nfcCode: student.nfcCode,
          imageUrl: student.imageUrl, // Keep URL as fallback
          imageBase64: imageBase64, // Base64 for offline caching
        }
      })
    )

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      count: studentsWithImages.length,
      data: studentsWithImages,
    })
  } catch (error) {
    console.error('POST /api/sync/request error:', error)
    return NextResponse.json(
      { error: 'Failed to process sync request' },
      { status: 500 }
    )
  }
}
