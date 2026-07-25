-- CreateTable Student
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "indexNumber" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "nfcCode" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateIndex Student unique
CREATE UNIQUE INDEX "Student_indexNumber_key" ON "Student"("indexNumber");
CREATE UNIQUE INDEX "Student_nfcCode_key" ON "Student"("nfcCode");

-- CreateTable SyncSession
CREATE TABLE "SyncSession" (
    "id" TEXT NOT NULL,
    "indexFrom" INTEGER NOT NULL,
    "indexTo" INTEGER NOT NULL,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requestedBy" TEXT,
    "deviceInfo" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "studentCount" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "SyncSession_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SyncSession_requestedAt_idx" ON "SyncSession"("requestedAt");
CREATE INDEX "SyncSession_status_idx" ON "SyncSession"("status");

-- CreateTable VerificationResult
CREATE TABLE "VerificationResult" (
    "id" TEXT NOT NULL,
    "indexNumber" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL,
    "verifiedBy" TEXT,
    "confidence" DOUBLE PRECISION,
    "metadata" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionId" TEXT,
    "studentId" TEXT,
    CONSTRAINT "VerificationResult_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "VerificationResult_indexNumber_idx" ON "VerificationResult"("indexNumber");
CREATE INDEX "VerificationResult_verifiedAt_idx" ON "VerificationResult"("verifiedAt");
CREATE INDEX "VerificationResult_sessionId_idx" ON "VerificationResult"("sessionId");
CREATE INDEX "VerificationResult_studentId_idx" ON "VerificationResult"("studentId");

-- AddForeignKey
ALTER TABLE "VerificationResult" ADD CONSTRAINT "VerificationResult_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "SyncSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VerificationResult" ADD CONSTRAINT "VerificationResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE SET NULL ON UPDATE CASCADE;
