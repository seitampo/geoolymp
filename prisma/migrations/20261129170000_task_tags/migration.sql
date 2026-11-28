-- Task topics for the student archive. Purely additive: the column is optional
-- with an empty default, so the code currently deployed keeps working.
ALTER TABLE "Task" ADD COLUMN "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
