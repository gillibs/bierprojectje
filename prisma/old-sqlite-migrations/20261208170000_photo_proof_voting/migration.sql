-- AlterTable
ALTER TABLE "Activity" ADD COLUMN "drinkLogId" TEXT;

-- AlterTable
ALTER TABLE "DrinkLog" ADD COLUMN "photoUrl" TEXT;
ALTER TABLE "DrinkLog" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'APPROVED';

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "drinkLogId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "approve" BOOLEAN NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Vote_drinkLogId_fkey" FOREIGN KEY ("drinkLogId") REFERENCES "DrinkLog" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Vote_drinkLogId_userId_key" ON "Vote"("drinkLogId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Activity_drinkLogId_key" ON "Activity"("drinkLogId");

-- CreateIndex
CREATE INDEX "DrinkLog_status_idx" ON "DrinkLog"("status");
