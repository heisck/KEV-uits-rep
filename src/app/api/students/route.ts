import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface CreateStudentBody {
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
  imageUrl: string
}

// POST /api/students — Register a new student
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateStudentBody
    const { firstName, lastName, indexNumber, studentId, nfcCode, imageUrl } = body

    if (!firstName || !lastName || !indexNumber || !studentId || !nfcCode || !imageUrl) {
      return NextResponse.json(
        {
          error:
            'All fields are required: firstName, lastName, indexNumber, studentId, nfcCode, imageUrl',
        },
        { status: 400 }
      )
    }

    const existing = await prisma.student.findFirst({
      where: {
        OR: [{ indexNumber }, { nfcCode }],
      },
    })

    if (existing) {
      const conflicts: string[] = []
      if (existing.indexNumber === indexNumber) conflicts.push('indexNumber')
      if (existing.nfcCode === nfcCode) conflicts.push('nfcCode')
      return NextResponse.json(
        { error: `Student already exists with conflicting: ${conflicts.join(', ')}` },
        { status: 409 }
      )
    }

    const student = await prisma.student.create({
      data: {
        firstName,
        lastName,
        indexNumber,
        studentId,
        nfcCode,
        imageUrl,
      },
    })

    return NextResponse.json({ success: true, data: student }, { status: 201 })
  } catch (error) {
    console.error('POST /api/students error:', error)
    return NextResponse.json({ error: 'Failed to register student' }, { status: 500 })
  }
}
