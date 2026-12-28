
import { describe, expect, it } from "vitest";

import { JobPostingMapper } from "../../../src/infrastructure/prisma/JobPostingMapper";
import { JobPosting } from "../../../src/domain/job-posting/entities/JobPosting";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobTitle } from "../../../src/domain/job-posting/value-objects/JobTitle";
import { CompanyName } from "../../../src/domain/job-posting/value-objects/CompanyName";
import { JobDescription } from "../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingStatus } from "../../../src/domain/job-posting/value-objects/JobPostingStatus";
import { EmploymentType } from "../../../src/domain/profile/value-objects/EmploymentType";
import { WorkMode } from "../../../src/domain/profile/value-objects/WorkMode";

describe("JobPostingMapper", () => {
  const mapper = new JobPostingMapper();

  const record = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    title: "Full Stack Developer",
    companyName: "Acme Oy",
    description: "Build web applications.",
    location: "Helsinki",
    employmentType: "FULL_TIME",
    workMode: "HYBRID",
    status: "OPEN",
  } as const;

  it("maps a Prisma record into a JobPosting", () => {
    const posting = mapper.toDomain(record);

    expect(posting).toBeInstanceOf(JobPosting);
    expect(posting.id.value).toBe(record.id);
    expect(posting.title.value).toBe(record.title);
    expect(posting.companyName.value).toBe(record.companyName);
    expect(posting.description.value).toBe(record.description);
    expect(posting.location.value).toBe(record.location);
    expect(posting.employmentType.value).toBe(record.employmentType);
    expect(posting.workMode?.value).toBe(record.workMode);
    expect(posting.status.value).toBe(record.status);
  });

  it("maps a Prisma record with null workMode into a JobPosting with undefined workMode", () => {
    const posting = mapper.toDomain({
      ...record,
      workMode: null,
    });

    expect(posting.workMode).toBeUndefined();
  });

  it("maps a JobPosting into persistence data", () => {
    const posting = JobPosting.create({
      id: JobPostingId.from(record.id),
      title: JobTitle.create(record.title),
      companyName: CompanyName.create(record.companyName),
      description: JobDescription.create(record.description),
      location: JobLocation.create(record.location),
      employmentType: EmploymentType.create(record.employmentType),
      workMode: WorkMode.create(record.workMode),
      status: JobPostingStatus.create(record.status),
    });

    expect(mapper.toPersistence(posting)).toEqual(record);
  });
});
