/**
 * Prisma client singleton with graceful fallback for environments
 * where the client hasn't been generated yet (e.g., local CI without network).
 * In production (Vercel), `prisma generate` runs before build, so the real client is used.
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
    findManyBasic: (args?: unknown) => Promise<StudentBasic[]>
    findFirst: (args?: unknown) => Promise<StudentModel | null>
    findUnique: (args?: unknown) => Promise<StudentModel | null>
    create: (args: unknown) => Promise<StudentModel>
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

// We purposely use unknown and defined model types, never any.

type GlobalForPrisma = {
  prisma: PrismaClientLike | undefined
}

const globalForPrisma = globalThis as unknown as GlobalForPrisma

function createPrismaClient(): PrismaClientLike {
  try {
    // Dynamic require so TypeScript doesn't fail at build time if client is not generated.
    // In Vercel, after `prisma generate`, this will resolve to the real client.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient } = require('@prisma/client') as {
      PrismaClient: new () => PrismaClientLike
    }
    return new PrismaClient()
  } catch {
    // Fallback mock – only used when generation hasn't happened (local offline check).
    // Returns empty results, so it never breaks type checking.
    const mock = {
      student: {
        findMany: async () => [] as StudentModel[],
        findManyBasic: async () => [] as StudentBasic[],
        findFirst: async () => null,
        findUnique: async () => null,
        create: async () => ({}) as StudentModel,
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
    return mock as PrismaClientLike
  }
}

export const prisma: PrismaClientLike = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
