-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT');

-- CreateEnum
CREATE TYPE "WorkMode" AS ENUM ('REMOTE', 'HYBRID', 'ONSITE');

-- CreateEnum
CREATE TYPE "JobPostingStatus" AS ENUM ('OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('OPEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "AvailabilityStatus" AS ENUM ('AVAILABLE', 'UNAVAILABLE');

-- CreateTable
CREATE TABLE "JobPosting" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "employmentType" "EmploymentType" NOT NULL,
    "workMode" "WorkMode",
    "status" "JobPostingStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobPosting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalJobPublication" (
    "id" UUID NOT NULL,
    "jobPostingId" UUID NOT NULL,
    "source" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "publicationStatus" "PublicationStatus" NOT NULL,
    "availabilityStatus" "AvailabilityStatus" NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL,
    "unavailableAt" TIMESTAMP(3),

    CONSTRAINT "ExternalJobPublication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExternalJobPublication_jobPostingId_idx" ON "ExternalJobPublication"("jobPostingId");

-- CreateIndex
CREATE INDEX "ExternalJobPublication_availabilityStatus_idx" ON "ExternalJobPublication"("availabilityStatus");

-- CreateIndex
CREATE UNIQUE INDEX "ExternalJobPublication_source_externalId_key" ON "ExternalJobPublication"("source", "externalId");

-- AddForeignKey
ALTER TABLE "ExternalJobPublication" ADD CONSTRAINT "ExternalJobPublication_jobPostingId_fkey" FOREIGN KEY ("jobPostingId") REFERENCES "JobPosting"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
