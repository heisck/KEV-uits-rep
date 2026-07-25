/**
 * Prisma client singleton — Prisma 7 compatible
 * - Uses @prisma/adapter-pg with pg Pool
 * - Graceful fallback for offline type checking (no DATABASE_URL or no generated client)
 * - Zero `any` types — only explicit domain types and unknown
 */

export type StudentModel = {
  id: string
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
  imageUrl: string
  createdAt: Date
  updatedAt: Date
}

export type SyncSessionModel = {
  id: string
  indexFrom: number
  indexTo: number
  requestedAt: Date
  requestedBy: string | null
  deviceInfo: string | null
  status: string
  studentCount: number
}

export type VerificationResultModel = {
  id: string
  indexNumber: string
  verified: boolean
  verifiedAt: Date
  verifiedBy: string | null
  confidence: number | null
  metadata: string | null
  receivedAt: Date
  sessionId: string | null
  studentId: string | null
}

export type StudentBasic = Pick<
  StudentModel,
  'id' | 'firstName' | 'lastName' | 'indexNumber' | 'studentId' | 'nfcCode' | 'imageUrl'
>

export type SessionWithCount = SyncSessionModel & {
  _count: { results: number }
}

export type PrismaClientLike = {
  student: {
    findMany: (args?: unknown) => Promise<StudentModel[]>
    findFirst: (args?: unknown) => Promise<StudentModel | null>
    findUnique: (args?: unknown) => Promise<StudentModel | null>
    create: (args: unknown) => Promise<StudentModel>
    update: (args: unknown) => Promise<StudentModel>
  }
  syncSession: {
    create: (args: unknown) => Promise<SyncSessionModel>
    update: (args: unknown) => Promise<SyncSessionModel>
    findMany: (args?: unknown) => Promise<SessionWithCount[]>
    findUnique: (args: unknown) => Promise<SyncSessionModel | null>
  }
  verificationResult: {
    findMany: (args?: unknown) => Promise<VerificationResultModel[]>
    create: (args: unknown) => Promise<VerificationResultModel>
  }
}

type GlobalForPrisma = {
  prisma: PrismaClientLike | undefined
}

const globalForPrisma = globalThis as unknown as GlobalForPrisma

function createMockClient(): PrismaClientLike {
  return {
    student: {
      findMany: async () => [] as StudentModel[],
      findFirst: async () => null,
      findUnique: async () => null,
      create: async () => ({}) as StudentModel,
      update: async () => ({}) as StudentModel,
    },
    syncSession: {
      create: async () => ({}) as SyncSessionModel,
      update: async () => ({}) as SyncSessionModel,
      findMany: async () => [] as SessionWithCount[],
      findUnique: async () => null,
    },
    verificationResult: {
      findMany: async () => [] as VerificationResultModel[],
      create: async () => ({}) as VerificationResultModel,
    },
  }
}

function createRealClient(): PrismaClientLike | null {
  try {
    const databaseUrl = process.env.DATABASE_URL
    if (!databaseUrl) {
      return null
    }

    // Dynamic requires to survive environments where client isn't generated yet
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient } = require('@prisma/client') as {
      PrismaClient: new (args?: unknown) => PrismaClientLike
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaPg } = require('@prisma/adapter-pg') as {
      PrismaPg: new (pool: unknown) => unknown
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool } = require('pg') as {
      Pool: new (config: { connectionString: string }) => unknown
    }

    const pool = new Pool({ connectionString: databaseUrl })
    const adapter = new PrismaPg(pool)
    // Prisma 7 requires adapter in constructor
    return new PrismaClient({ adapter } as unknown as undefined) as unknown as PrismaClientLike
  } catch {
    return null
  }
}

function createPrismaClient(): PrismaClientLike {
  const real = createRealClient()
  if (real) {
    return real
  }
  return createMockClient()
}

export const prisma: PrismaClientLike = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
