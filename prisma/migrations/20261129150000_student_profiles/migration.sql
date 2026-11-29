-- Student profiles: public nickname and an opt-out switch. Purely additive:
-- both columns are optional / have defaults, so the code currently deployed
-- keeps working before and after this migration.
ALTER TABLE "User"
  ADD COLUMN "nickname" TEXT,
  ADD COLUMN "profileHidden" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "User_nickname_key" ON "User"("nickname");
