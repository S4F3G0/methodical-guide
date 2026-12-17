-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('SINGLE', 'MULTIPLE', 'MATCHING', 'ORDERING', 'TEXT');

-- AlterTable
ALTER TABLE "Question" ADD COLUMN "type" "QuestionType" NOT NULL DEFAULT 'SINGLE';
ALTER TABLE "Question" ADD COLUMN "pairs" JSONB;
ALTER TABLE "Question" ADD COLUMN "acceptedAnswers" JSONB;
