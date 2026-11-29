-- Kazakh version of the AI feedback, so one AI request serves both interface languages.
-- Purely additive: optional column, the deployed code keeps working.
ALTER TABLE "Review" ADD COLUMN "feedbackKk" TEXT;
