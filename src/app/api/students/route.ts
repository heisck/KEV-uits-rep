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

interface UpdateStudentBody {
  id?: string
  indexNumber: string
  firstName?: string
  lastName?: string
  studentId?: string
  nfcCode?: string
  imageUrl?: string
}

// GET /api/students — List students or get single by indexNumber
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const indexNumber = searchParams.get('indexNumber')
    const search = searchParams.get('search')
    const limitParam = searchParams.get('limit')
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : 100
    const limit = Number.isNaN(parsedLimit) ? 100 : Math.min(Math.max(parsedLimit, 1), 500)

    if (indexNumber) {
      const student = await prisma.student.findUnique({
        where: { indexNumber },
      })
      if (!student) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 })
      }
      return NextResponse.json({ success: true, data: student })
    }

    // Simple search filter
    const where = search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' as const } },
            { lastName: { contains: search, mode: 'insensitive' as const } },
            { indexNumber: { contains: search, mode: 'insensitive' as const } },
            { studentId: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : undefined

    // Use any for where to avoid Prisma type complexity in mock, but cast as unknown
    const students = (await prisma.student.findMany({
      where: where as unknown as undefined,
      orderBy: { createdAt: 'desc' },
      take: limit,
    })) as unknown as Awaited<ReturnType<typeof prisma.student.findMany>>[]

    return NextResponse.json({ success: true, count: students.length, data: students })
  } catch (error) {
    console.error('GET /api/students error:', error)
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 })
  }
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

    const existing = (await prisma.student.findFirst({
      where: {
        OR: [{ indexNumber }, { nfcCode }],
      },
    })) as unknown as { indexNumber: string; nfcCode: string } | null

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

// PUT /api/students — Update existing student
export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as UpdateStudentBody
    const { indexNumber, firstName, lastName, studentId, nfcCode, imageUrl, id } = body

    if (!indexNumber) {
      return NextResponse.json({ error: 'indexNumber is required for update' }, { status: 400 })
    }

    const existing = (await prisma.student.findUnique({
      where: { indexNumber },
    })) as unknown as { id: string; indexNumber: string; nfcCode: string } | null

    if (!existing) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // If nfcCode is being changed, check for conflict with other students
    if (nfcCode && nfcCode !== existing.nfcCode) {
      const nfcExists = (await prisma.student.findFirst({
        where: { nfcCode, NOT: { id: existing.id } },
      })) as unknown as { id: string } | null
      if (nfcExists) {
        return NextResponse.json({ error: 'Another student already has this nfcCode' }, { status: 409 })
      }
    }

    // If id provided and indexNumber changing, check conflict
    if (id && indexNumber !== existing.indexNumber) {
      const indexExists = (await prisma.student.findFirst({
        where: { indexNumber, NOT: { id: existing.id } },
      })) as unknown as { id: string } | null
      if (indexExists) {
        return NextResponse.json(
          { error: 'Another student already has this indexNumber' },
          { status: 409 }
        )
      }
    }

    const updateData: Record<string, string> = {}
    if (firstName !== undefined) updateData.firstName = firstName
    if (lastName !== undefined) updateData.lastName = lastName
    if (studentId !== undefined) updateData.studentId = studentId
    if (nfcCode !== undefined) updateData.nfcCode = nfcCode
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl
    if (indexNumber !== undefined) updateData.indexNumber = indexNumber

    const updated = await prisma.student.update({
      where: { id: existing.id },
      data: updateData as unknown as undefined,
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('PUT /api/students error:', error)
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 })
  }
}
