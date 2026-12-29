import { describe, expect, it, vi } from "vitest";

import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";

import { PrismaJobPostingUnitOfWork } from "../../../src/infrastructure/prisma/PrismaJobPostingUnitOfWork";

import { JobPosting } from "../../../src/domain/job-posting/entities/JobPosting";
import { ExternalJobPublication } from "../../../src/domain/job-posting/entities/ExternalJobPublication";

import { JobTitle } from "../../../src/domain/job-posting/value-objects/JobTitle";
import { CompanyName } from "../../../src/domain/job-posting/value-objects/CompanyName";
import { JobDescription } from "../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingStatus } from "../../../src/domain/job-posting/value-objects/JobPostingStatus";
import { EmploymentType } from "../../../src/domain/profile/value-objects/EmploymentType";
import { WorkMode } from "../../../src/domain/profile/value-objects/WorkMode";

import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";

describe("PrismaJobPostingUnitOfWork", () => {
  it("provides both repositories using the same transaction", async () => {
    const jobPostingFindUnique = vi.fn().mockResolvedValue(null);
    const publicationFindUnique = vi.fn().mockResolvedValue(null);

    const transaction = {
      jobPosting: {
        findUnique: jobPostingFindUnique,
      },
      externalJobPublication: {
        findUnique: publicationFindUnique,
      },
    };

    const $transaction = vi.fn(
      async (callback: (tx: typeof transaction) => Promise<void>) =>
        callback(transaction),
    );

    const unitOfWork = new PrismaJobPostingUnitOfWork({
      $transaction,
    } as never);

    await unitOfWork.execute(async ({ jobPostings, publications }) => {
      const postingId = JobPostingId.from(
        "550e8400-e29b-41d4-a716-446655440000",
      );

      const source = JobPostingSource.create("ADZUNA");
      const externalId = ExternalJobId.create("adzuna-123");

      const posting = await jobPostings.findById(postingId);
      const publication = await publications.findBySourceAndExternalId(
        source,
        externalId,
      );

      expect(posting).toBeNull();
      expect(publication).toBeNull();
    });

    expect($transaction).toHaveBeenCalledOnce();

    expect(jobPostingFindUnique).toHaveBeenCalledWith({
      where: {
        id: "550e8400-e29b-41d4-a716-446655440000",
      },
    });

    expect(publicationFindUnique).toHaveBeenCalledWith({
      where: {
        source_externalId: {
          source: "ADZUNA",
          externalId: "adzuna-123",
        },
      },
    });
  });

  it("propagates errors from the transaction operation", async () => {
    const transaction = {
      jobPosting: {},
      externalJobPublication: {},
    };

    const error = new Error("Persistence failed");

    const $transaction = vi.fn(
      async (callback: (tx: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    );

    const unitOfWork = new PrismaJobPostingUnitOfWork({
      $transaction,
    } as never);

    await expect(
      unitOfWork.execute(async () => {
        throw error;
      }),
    ).rejects.toBe(error);

    expect($transaction).toHaveBeenCalledOnce();
  });

  it("saves job posting and publication using the same transaction", async () => {
    const jobPostingUpsert = vi.fn().mockResolvedValue({});
    const publicationUpsert = vi.fn().mockResolvedValue({});

    const transaction = {
      jobPosting: {
        upsert: jobPostingUpsert,
      },
      externalJobPublication: {
        upsert: publicationUpsert,
      },
    };

    const $transaction = vi.fn(
      async (callback: (tx: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    );

    const unitOfWork = new PrismaJobPostingUnitOfWork({
      $transaction,
    } as never);

    const postingId = JobPostingId.from("550e8400-e29b-41d4-a716-446655440000");

    const publicationId = ExternalJobPublicationId.from(
      "550e8400-e29b-41d4-a716-446655440001",
    );

    const source = JobPostingSource.create("ADZUNA");
    const externalId = ExternalJobId.create("adzuna-123");
    const observedAt = new Date("2026-12-29T08:00:00.000Z");

    const posting = JobPosting.create({
      id: postingId,
      title: JobTitle.create("Full Stack Developer"),
      companyName: CompanyName.create("Acme Oy"),
      description: JobDescription.create("Build web applications."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: WorkMode.create("HYBRID"),
      status: JobPostingStatus.create("OPEN"),
    });

    const publication = ExternalJobPublication.create({
      id: publicationId,
      jobPostingId: postingId,
      source,
      externalId,
      sourceUrl: "https://example.com/jobs/123",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt: observedAt,
    });

    await unitOfWork.execute(async ({ jobPostings, publications }) => {
      await jobPostings.save(posting);
      await publications.save(publication);
    });

    expect($transaction).toHaveBeenCalledOnce();
    expect(jobPostingUpsert).toHaveBeenCalledOnce();
    expect(publicationUpsert).toHaveBeenCalledOnce();

    expect(jobPostingUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: postingId.value },
      }),
    );

    expect(publicationUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          source_externalId: {
            source: source.value,
            externalId: externalId.value,
          },
        },
      }),
    );
  });
});
