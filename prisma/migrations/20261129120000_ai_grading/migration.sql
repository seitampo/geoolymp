-- AI pre-grading of text answers. Purely additive: new columns have defaults,
-- so the code currently deployed keeps working before and after this migration.
ALTER TABLE "Review"
  ADD COLUMN "aiScored" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "aiNoReference" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "TrainingAnswer"
  ADD COLUMN "aiScored" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "aiNoReference" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "AiUsage" (
  "id" SERIAL NOT NULL,
  "teacherId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AiUsage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AiUsage_teacherId_createdAt_idx" ON "AiUsage"("teacherId", "createdAt");

ALTER TABLE "AiUsage"
  ADD CONSTRAINT "AiUsage_teacherId_fkey"
  FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
