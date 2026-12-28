
import { afterEach, describe, expect, it, vi } from "vitest";

import { JobPosting } from "../../../src/domain/job-posting/entities/JobPosting";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobTitle } from "../../../src/domain/job-posting/value-objects/JobTitle";
import { CompanyName } from "../../../src/domain/job-posting/value-objects/CompanyName";
import { JobDescription } from "../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingStatus } from "../../../src/domain/job-posting/value-objects/JobPostingStatus";
import { EmploymentType } from "../../../src/domain/profile/value-objects/EmploymentType";
import { WorkMode } from "../../../src/domain/profile/value-objects/WorkMode";

import { PrismaJobPostingRepository } from "../../../src/infrastructure/prisma/PrismaJobPostingRepository";

describe("PrismaJobPostingRepository", () => {
  const id = JobPostingId.from(
    "550e8400-e29b-41d4-a716-446655440000",
  );

  const posting = JobPosting.create({
    id,
    title: JobTitle.create("Full Stack Developer"),
    companyName: CompanyName.create("Acme Oy"),
    description: JobDescription.create("Build web applications."),
    location: JobLocation.create("Helsinki"),
    employmentType: EmploymentType.create("FULL_TIME"),
    workMode: WorkMode.create("HYBRID"),
    status: JobPostingStatus.create("OPEN"),
  });

  const record = {
    id: id.value,
    title: "Full Stack Developer",
    companyName: "Acme Oy",
    description: "Build web applications.",
    location: "Helsinki",
    employmentType: "FULL_TIME",
    workMode: "HYBRID",
    status: "OPEN",
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves a job posting using its id as the unique key", async () => {
    const upsert = vi.fn().mockResolvedValue({});
    const prisma = {
      jobPosting: { upsert },
    };

    const repository = new PrismaJobPostingRepository(prisma as never);

    await repository.save(posting);

    expect(upsert).toHaveBeenCalledWith({
      where: { id: id.value },
      create: record,
      update: {
        title: record.title,
        companyName: record.companyName,
        description: record.description,
        location: record.location,
        employmentType: record.employmentType,
        workMode: record.workMode,
        status: record.status,
      },
    });
  });

  it("loads a job posting by id", async () => {
    const findUnique = vi.fn().mockResolvedValue({
      ...record,
      createdAt: new Date("2026-12-20T08:00:00.000Z"),
      updatedAt: new Date("2026-12-22T08:00:00.000Z"),
    });

    const prisma = {
      jobPosting: { findUnique },
    };

    const repository = new PrismaJobPostingRepository(prisma as never);

    const result = await repository.findById(id);

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: id.value },
    });
    expect(result).toBeInstanceOf(JobPosting);
    expect(result?.id.equals(id)).toBe(true);
    expect(result?.title.value).toBe(record.title);
  });

  it("returns null when no job posting exists for the id", async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const prisma = {
      jobPosting: { findUnique },
    };

    const repository = new PrismaJobPostingRepository(prisma as never);

    const result = await repository.findById(id);

    expect(result).toBeNull();
  });
});
