-- CreateTable
CREATE TABLE "HospitalRoom" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomNumber" TEXT NOT NULL,
    "roomType" TEXT NOT NULL DEFAULT 'STANDARD',
    "floor" INTEGER NOT NULL DEFAULT 1,
    "capacity" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "RoomAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "patientId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "admissionDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dischargeDate" DATETIME,
    "assignmentStatus" TEXT NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT "RoomAssignment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoomAssignment_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "HospitalRoom" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "HospitalRoom_roomNumber_key" ON "HospitalRoom"("roomNumber");

-- CreateIndex
CREATE INDEX "HospitalRoom_roomType_idx" ON "HospitalRoom"("roomType");

-- CreateIndex
CREATE INDEX "HospitalRoom_status_idx" ON "HospitalRoom"("status");

-- CreateIndex
CREATE INDEX "HospitalRoom_floor_idx" ON "HospitalRoom"("floor");

-- CreateIndex
CREATE INDEX "RoomAssignment_patientId_idx" ON "RoomAssignment"("patientId");

-- CreateIndex
CREATE INDEX "RoomAssignment_roomId_idx" ON "RoomAssignment"("roomId");

-- CreateIndex
CREATE INDEX "RoomAssignment_assignmentStatus_idx" ON "RoomAssignment"("assignmentStatus");
