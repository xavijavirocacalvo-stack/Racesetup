-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "MotoCategory" AS ENUM ('PITBIKE', 'SUPERMOTARD', 'SUPERSPORT', 'SUPERBIKE', 'NAKED', 'CIRCUITO', 'OTRA');

-- CreateEnum
CREATE TYPE "TirePosition" AS ENUM ('FRONT', 'REAR');

-- CreateEnum
CREATE TYPE "TireStatus" AS ENUM ('NUEVO', 'EN_USO', 'USADO', 'RETIRADO');

-- CreateEnum
CREATE TYPE "Weather" AS ENUM ('SOLEADO', 'NUBLADO', 'LLUVIA', 'MIXTO', 'VIENTO', 'CALOR_EXTREMO', 'FRIO');

-- CreateEnum
CREATE TYPE "TrackCondition" AS ENUM ('SECA', 'HUMEDA', 'MOJADA', 'MIXTA');

-- CreateEnum
CREATE TYPE "LapSource" AS ENUM ('MANUAL', 'IMPORT');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "locale" TEXT NOT NULL DEFAULT 'es',
    "pressureUnit" TEXT NOT NULL DEFAULT 'bar',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userAgent" TEXT,
    "ip" TEXT,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Motorcycle" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER,
    "displacement" INTEGER,
    "category" "MotoCategory" NOT NULL DEFAULT 'OTRA',
    "nickname" TEXT,
    "weightKg" DOUBLE PRECISION,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Motorcycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Component" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "motorcycleId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "brand" TEXT,
    "model" TEXT,
    "installedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Component_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuspensionSetup" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "motorcycleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "forkSpringRate" DOUBLE PRECISION,
    "forkPreload" DOUBLE PRECISION,
    "forkCompression" DOUBLE PRECISION,
    "forkCompressionHigh" DOUBLE PRECISION,
    "forkRebound" DOUBLE PRECISION,
    "forkOilLevel" DOUBLE PRECISION,
    "forkHeight" DOUBLE PRECISION,
    "shockSpringRate" DOUBLE PRECISION,
    "shockPreload" DOUBLE PRECISION,
    "shockCompression" DOUBLE PRECISION,
    "shockCompressionHigh" DOUBLE PRECISION,
    "shockRebound" DOUBLE PRECISION,
    "shockLength" DOUBLE PRECISION,
    "sagFrontStatic" DOUBLE PRECISION,
    "sagFrontRider" DOUBLE PRECISION,
    "sagRearStatic" DOUBLE PRECISION,
    "sagRearRider" DOUBLE PRECISION,
    "rearRideHeight" DOUBLE PRECISION,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuspensionSetup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeometryRecord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "motorcycleId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "label" TEXT,
    "forkProtrusion" DOUBLE PRECISION,
    "rearRideHeight" DOUBLE PRECISION,
    "wheelbase" DOUBLE PRECISION,
    "rakeDeg" DOUBLE PRECISION,
    "trail" DOUBLE PRECISION,
    "swingarmLength" DOUBLE PRECISION,
    "pivotHeight" DOUBLE PRECISION,
    "rearAxlePosition" DOUBLE PRECISION,
    "frontSprocket" INTEGER,
    "rearSprocket" INTEGER,
    "chainLinks" INTEGER,
    "measurementNotes" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeometryRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tire" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "motorcycleId" TEXT,
    "position" "TirePosition" NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "size" TEXT,
    "compound" TEXT,
    "dotCode" TEXT,
    "status" "TireStatus" NOT NULL DEFAULT 'NUEVO',
    "wearPercent" DOUBLE PRECISION,
    "mountedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TireLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tireId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pressureCold" DOUBLE PRECISION,
    "pressureHot" DOUBLE PRECISION,
    "temperatureC" DOUBLE PRECISION,
    "wearPercent" DOUBLE PRECISION,
    "laps" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TireLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Circuit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "country" TEXT,
    "lengthM" INTEGER,
    "sectors" INTEGER DEFAULT 3,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Circuit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trackday" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "circuitId" TEXT NOT NULL,
    "motorcycleId" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "organizer" TEXT,
    "ambientTempC" DOUBLE PRECISION,
    "trackTempC" DOUBLE PRECISION,
    "weather" "Weather",
    "trackCondition" "TrackCondition",
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trackday_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RidingSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trackdayId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "name" TEXT,
    "startTime" TEXT,
    "setupId" TEXT,
    "frontTireId" TEXT,
    "rearTireId" TEXT,
    "frontPressureCold" DOUBLE PRECISION,
    "frontPressureHot" DOUBLE PRECISION,
    "rearPressureCold" DOUBLE PRECISION,
    "rearPressureHot" DOUBLE PRECISION,
    "ambientTempC" DOUBLE PRECISION,
    "trackTempC" DOUBLE PRECISION,
    "weather" "Weather",
    "trackCondition" "TrackCondition",
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RidingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lap" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "lapNumber" INTEGER NOT NULL,
    "timeMs" INTEGER NOT NULL,
    "sectorsMs" INTEGER[],
    "valid" BOOLEAN NOT NULL DEFAULT true,
    "source" "LapSource" NOT NULL DEFAULT 'MANUAL',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Lap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT,
    "message" TEXT NOT NULL,
    "handled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentBlock" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'es',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "target" TEXT,
    "meta" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ErrorLog" (
    "id" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'error',
    "message" TEXT NOT NULL,
    "stack" TEXT,
    "path" TEXT,
    "userId" TEXT,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ErrorLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_idx" ON "PasswordResetToken"("userId");

-- CreateIndex
CREATE INDEX "Motorcycle_userId_idx" ON "Motorcycle"("userId");

-- CreateIndex
CREATE INDEX "Component_userId_idx" ON "Component"("userId");

-- CreateIndex
CREATE INDEX "Component_motorcycleId_idx" ON "Component"("motorcycleId");

-- CreateIndex
CREATE INDEX "SuspensionSetup_userId_idx" ON "SuspensionSetup"("userId");

-- CreateIndex
CREATE INDEX "SuspensionSetup_motorcycleId_idx" ON "SuspensionSetup"("motorcycleId");

-- CreateIndex
CREATE INDEX "GeometryRecord_userId_idx" ON "GeometryRecord"("userId");

-- CreateIndex
CREATE INDEX "GeometryRecord_motorcycleId_idx" ON "GeometryRecord"("motorcycleId");

-- CreateIndex
CREATE INDEX "Tire_userId_idx" ON "Tire"("userId");

-- CreateIndex
CREATE INDEX "TireLog_userId_idx" ON "TireLog"("userId");

-- CreateIndex
CREATE INDEX "TireLog_tireId_idx" ON "TireLog"("tireId");

-- CreateIndex
CREATE INDEX "Circuit_userId_idx" ON "Circuit"("userId");

-- CreateIndex
CREATE INDEX "Trackday_userId_idx" ON "Trackday"("userId");

-- CreateIndex
CREATE INDEX "Trackday_userId_date_idx" ON "Trackday"("userId", "date");

-- CreateIndex
CREATE INDEX "RidingSession_userId_idx" ON "RidingSession"("userId");

-- CreateIndex
CREATE INDEX "RidingSession_trackdayId_idx" ON "RidingSession"("trackdayId");

-- CreateIndex
CREATE INDEX "Lap_userId_idx" ON "Lap"("userId");

-- CreateIndex
CREATE INDEX "Lap_sessionId_idx" ON "Lap"("sessionId");

-- CreateIndex
CREATE INDEX "ContentBlock_kind_published_idx" ON "ContentBlock"("kind", "published");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_idx" ON "AuditLog"("actorId");

-- CreateIndex
CREATE INDEX "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Motorcycle" ADD CONSTRAINT "Motorcycle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Component" ADD CONSTRAINT "Component_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Component" ADD CONSTRAINT "Component_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuspensionSetup" ADD CONSTRAINT "SuspensionSetup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuspensionSetup" ADD CONSTRAINT "SuspensionSetup_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeometryRecord" ADD CONSTRAINT "GeometryRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeometryRecord" ADD CONSTRAINT "GeometryRecord_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tire" ADD CONSTRAINT "Tire_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tire" ADD CONSTRAINT "Tire_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TireLog" ADD CONSTRAINT "TireLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TireLog" ADD CONSTRAINT "TireLog_tireId_fkey" FOREIGN KEY ("tireId") REFERENCES "Tire"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Circuit" ADD CONSTRAINT "Circuit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trackday" ADD CONSTRAINT "Trackday_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trackday" ADD CONSTRAINT "Trackday_circuitId_fkey" FOREIGN KEY ("circuitId") REFERENCES "Circuit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trackday" ADD CONSTRAINT "Trackday_motorcycleId_fkey" FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RidingSession" ADD CONSTRAINT "RidingSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RidingSession" ADD CONSTRAINT "RidingSession_trackdayId_fkey" FOREIGN KEY ("trackdayId") REFERENCES "Trackday"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RidingSession" ADD CONSTRAINT "RidingSession_setupId_fkey" FOREIGN KEY ("setupId") REFERENCES "SuspensionSetup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RidingSession" ADD CONSTRAINT "RidingSession_frontTireId_fkey" FOREIGN KEY ("frontTireId") REFERENCES "Tire"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RidingSession" ADD CONSTRAINT "RidingSession_rearTireId_fkey" FOREIGN KEY ("rearTireId") REFERENCES "Tire"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lap" ADD CONSTRAINT "Lap_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lap" ADD CONSTRAINT "Lap_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "RidingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
