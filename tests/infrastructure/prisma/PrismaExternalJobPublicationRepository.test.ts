
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExternalJobPublication } from "../../../src/domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";

import { PrismaExternalJobPublicationRepository } from "../../../src/infrastructure/prisma/PrismaExternalJobPublicationRepository";

describe("PrismaExternalJobPublicationRepository", () => {
  const publicationId = ExternalJobPublicationId.from(
    "550e8400-e29b-41d4-a716-446655440001",
  );
  const jobPostingId = JobPostingId.from(
    "550e8400-e29b-41d4-a716-446655440000",
  );
  const source = JobPostingSource.create("ADZUNA");
  const externalId = ExternalJobId.create("adzuna-123");

  const firstSeenAt = new Date("2026-12-20T08:00:00.000Z");

  const publication = ExternalJobPublication.create({
    id: publicationId,
    jobPostingId,
    source,
    externalId,
    sourceUrl: "https://example.com/jobs/123",
    publicationStatus: PublicationStatus.create("OPEN"),
    firstSeenAt,
  });

  const record = {
    id: publicationId.value,
    jobPostingId: jobPostingId.value,
    source: source.value,
    externalId: externalId.value,
    sourceUrl: "https://example.com/jobs/123",
    publicationStatus: "OPEN",
    availabilityStatus: "AVAILABLE",
    firstSeenAt,
    lastSeenAt: firstSeenAt,
    unavailableAt: null,
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves a publication using source and externalId as the unique key", async () => {
    const upsert = vi.fn().mockResolvedValue({});
    const prisma = {
      externalJobPublication: { upsert },
    };

    const repository = new PrismaExternalJobPublicationRepository(
      prisma as never,
    );

    await repository.save(publication);

    expect(upsert).toHaveBeenCalledWith({
      where: {
        source_externalId: {
          source: source.value,
          externalId: externalId.value,
        },
      },
      create: record,
      update: {
        jobPostingId: record.jobPostingId,
        sourceUrl: record.sourceUrl,
        publicationStatus: record.publicationStatus,
        availabilityStatus: record.availabilityStatus,
        lastSeenAt: record.lastSeenAt,
        unavailableAt: record.unavailableAt,
      },
    });
  });

  it("loads a publication by source and externalId", async () => {
    const findUnique = vi.fn().mockResolvedValue(record);
    const prisma = {
      externalJobPublication: { findUnique },
    };

    const repository = new PrismaExternalJobPublicationRepository(
      prisma as never,
    );

    const result = await repository.findBySourceAndExternalId(
      source,
      externalId,
    );

    expect(findUnique).toHaveBeenCalledWith({
      where: {
        source_externalId: {
          source: source.value,
          externalId: externalId.value,
        },
      },
    });

    expect(result).toBeInstanceOf(ExternalJobPublication);
    expect(result?.id.equals(publicationId)).toBe(true);
    expect(result?.jobPostingId.equals(jobPostingId)).toBe(true);
    expect(result?.sourceUrl).toBe(record.sourceUrl);
  });

  it("returns null when no publication exists for the source and externalId", async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const prisma = {
      externalJobPublication: { findUnique },
    };

    const repository = new PrismaExternalJobPublicationRepository(
      prisma as never,
    );

    const result = await repository.findBySourceAndExternalId(
      source,
      externalId,
    );

    expect(result).toBeNull();
  });

  it("loads all publications associated with a jobPostingId", async () => {
    const findMany = vi.fn().mockResolvedValue([record]);
    const prisma = {
      externalJobPublication: { findMany },
    };

    const repository = new PrismaExternalJobPublicationRepository(
      prisma as never,
    );

    const result = await repository.findByJobPostingId(jobPostingId);

    expect(findMany).toHaveBeenCalledWith({
      where: { jobPostingId: jobPostingId.value },
    });

    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(ExternalJobPublication);
    expect(result[0].externalId.value).toBe(externalId.value);
  });
});
