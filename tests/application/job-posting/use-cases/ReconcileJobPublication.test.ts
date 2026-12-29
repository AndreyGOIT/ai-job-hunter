import { describe, expect, it, vi } from "vitest";
import { ReconcileJobPublication } from "../../../../src/application/job-posting/use-cases/ReconcileJobPublication";
import { JobPosting } from "../../../../src/domain/job-posting/entities/JobPosting";
import { ExternalJobPublication } from "../../../../src/domain/job-posting/entities/ExternalJobPublication";
import { CompanyName } from "../../../../src/domain/job-posting/value-objects/CompanyName";
import { ExternalJobId } from "../../../../src/domain/job-posting/value-objects/ExternalJobId";
import { JobDescription } from "../../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingSource } from "../../../../src/domain/job-posting/value-objects/JobPostingSource";
import { JobTitle } from "../../../../src/domain/job-posting/value-objects/JobTitle";
import { PublicationStatus } from "../../../../src/domain/job-posting/value-objects/PublicationStatus";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { JobPostingId } from "../../../../src/domain/job-posting/value-objects/JobPostingId";
import { ExternalJobPublicationId } from "../../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingStatus } from "../../../../src/domain/job-posting/value-objects/JobPostingStatus";

describe("ReconcileJobPublication", () => {
  it("creates and saves a job posting and publication when publication is new", async () => {
    const observedAt = new Date("2026-12-29T10:00:00.000Z");

    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/123",
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt,
    };

    let savedPosting: JobPosting | undefined;
    let savedPublication: ExternalJobPublication | undefined;

    const jobPostings = {
      save: vi.fn(async (posting: JobPosting) => {
        savedPosting = posting;
      }),
      findById: vi.fn(),
    };

    const publications = {
      save: vi.fn(async (publication: ExternalJobPublication) => {
        savedPublication = publication;
      }),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(null),
      findByJobPostingId: vi.fn(),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await useCase.execute(incoming);

    expect(publications.findBySourceAndExternalId).toHaveBeenCalledWith(
      incoming.source,
      incoming.externalId,
    );

    expect(jobPostings.save).toHaveBeenCalledOnce();
    expect(publications.save).toHaveBeenCalledOnce();

    expect(savedPosting).toBeInstanceOf(JobPosting);
    expect(savedPublication).toBeInstanceOf(ExternalJobPublication);

    expect(savedPosting?.title.equals(incoming.title)).toBe(true);
    expect(savedPosting?.companyName.equals(incoming.companyName)).toBe(true);
    expect(savedPosting?.description.equals(incoming.description)).toBe(true);
    expect(savedPosting?.location.equals(incoming.location)).toBe(true);
    expect(savedPosting?.employmentType.equals(incoming.employmentType)).toBe(
      true,
    );
    expect(savedPosting?.status.value).toBe("OPEN");

    expect(savedPublication?.jobPostingId.equals(savedPosting!.id)).toBe(true);
    expect(savedPublication?.source.equals(incoming.source)).toBe(true);
    expect(savedPublication?.externalId.equals(incoming.externalId)).toBe(true);
    expect(savedPublication?.sourceUrl).toBe(incoming.sourceUrl);
    expect(savedPublication?.firstSeenAt).toEqual(observedAt);
  });

  it("updates an existing publication without creating a new job posting", async () => {
    const firstSeenAt = new Date("2026-12-20T10:00:00.000Z");
    const observedAt = new Date("2026-12-29T10:00:00.000Z");

    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/updated",
      title: JobTitle.create("Updated Software Developer"),
      companyName: CompanyName.create("Updated Example Oy"),
      description: JobDescription.create("Updated description."),
      location: JobLocation.create("Espoo"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt,
    };

    const existingPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Original Software Developer"),
      companyName: CompanyName.create("Original Example Oy"),
      description: JobDescription.create("Original description."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      status: JobPostingStatus.create("CLOSED"),
    });

    const existingPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: existingPosting.id,
      source: incoming.source,
      externalId: incoming.externalId,
      sourceUrl: "https://www.adzuna.com/details/original",
      publicationStatus: PublicationStatus.create("CLOSED"),
      firstSeenAt,
    });

    existingPublication.markUnavailable(new Date("2026-12-22T10:00:00.000Z"));

    const jobPostingSave = vi.fn();
    const publicationSave = vi.fn();

    const jobPostings = {
      save: jobPostingSave,
      findById: vi.fn().mockResolvedValue(existingPosting),
    };

    const publications = {
      save: publicationSave,
      findBySourceAndExternalId: vi.fn().mockResolvedValue(existingPublication),
      findByJobPostingId: vi
        .fn()
        .mockImplementation(async () => [existingPublication]),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await useCase.execute(incoming);

    expect(publications.findBySourceAndExternalId).toHaveBeenCalledWith(
      incoming.source,
      incoming.externalId,
    );

    expect(jobPostings.findById).toHaveBeenCalledWith(
      existingPublication.jobPostingId,
    );

    expect(publicationSave).toHaveBeenCalledOnce();
    expect(jobPostingSave).toHaveBeenCalledOnce();

    expect(existingPublication.sourceUrl).toBe(incoming.sourceUrl);
    expect(existingPublication.publicationStatus.value).toBe("OPEN");
    expect(existingPublication.availabilityStatus.value).toBe("AVAILABLE");
    expect(existingPublication.lastSeenAt).toEqual(observedAt);
    expect(existingPublication.unavailableAt).toBeNull();

    expect(existingPosting.title.value).toBe("Original Software Developer");
    expect(existingPosting.companyName.value).toBe("Original Example Oy");
    expect(existingPosting.description.value).toBe("Original description.");
    expect(existingPosting.location.value).toBe("Helsinki");
    expect(existingPosting.status.value).toBe("OPEN");
  });

  it("ignores stale observations without changing or saving aggregates", async () => {
    const firstSeenAt = new Date("2026-12-20T10:00:00.000Z");
    const lastSeenAt = new Date("2026-12-28T10:00:00.000Z");
    const observedAt = new Date("2026-12-27T10:00:00.000Z");

    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/stale",
      title: JobTitle.create("Stale Software Developer"),
      companyName: CompanyName.create("Stale Example Oy"),
      description: JobDescription.create("Stale description."),
      location: JobLocation.create("Espoo"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("CLOSED"),
      observedAt,
    };

    const existingPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Original Software Developer"),
      companyName: CompanyName.create("Original Example Oy"),
      description: JobDescription.create("Original description."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      status: JobPostingStatus.create("OPEN"),
    });

    const existingPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: existingPosting.id,
      source: incoming.source,
      externalId: incoming.externalId,
      sourceUrl: "https://www.adzuna.com/details/original",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt,
    });

    existingPublication.updatePublicationStatus(
      PublicationStatus.create("OPEN"),
      lastSeenAt,
    );

    existingPublication.markUnavailable(lastSeenAt);

    const originalSourceUrl = existingPublication.sourceUrl;
    const originalPublicationStatus = existingPublication.publicationStatus;
    const originalAvailabilityStatus = existingPublication.availabilityStatus;
    const originalLastSeenAt = existingPublication.lastSeenAt;
    const originalUnavailableAt = existingPublication.unavailableAt;
    const originalPostingStatus = existingPosting.status;

    const jobPostings = {
      save: vi.fn(),
      findById: vi.fn().mockResolvedValue(existingPosting),
    };

    const publications = {
      save: vi.fn(),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(existingPublication),
      findByJobPostingId: vi.fn().mockResolvedValue([existingPublication]),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await useCase.execute(incoming);

    expect(existingPublication.sourceUrl).toBe(originalSourceUrl);
    expect(existingPublication.publicationStatus).toBe(
      originalPublicationStatus,
    );
    expect(existingPublication.availabilityStatus).toBe(
      originalAvailabilityStatus,
    );
    expect(existingPublication.lastSeenAt).toEqual(originalLastSeenAt);
    expect(existingPublication.unavailableAt).toEqual(originalUnavailableAt);
    expect(existingPosting.status).toBe(originalPostingStatus);

    expect(jobPostings.findById).not.toHaveBeenCalled();
    expect(jobPostings.save).not.toHaveBeenCalled();
    expect(publications.save).not.toHaveBeenCalled();
    expect(publications.findByJobPostingId).not.toHaveBeenCalled();
  });

  it("throws when an existing publication references a missing job posting", async () => {
    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/123",
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt: new Date("2026-12-29T10:00:00.000Z"),
    };

    const existingPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: JobPostingId.create(),
      source: incoming.source,
      externalId: incoming.externalId,
      sourceUrl: "https://www.adzuna.com/details/original",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt: new Date("2026-12-20T10:00:00.000Z"),
    });

    const jobPostings = {
      save: vi.fn(),
      findById: vi.fn().mockResolvedValue(null),
    };

    const publications = {
      save: vi.fn(),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(existingPublication),
      findByJobPostingId: vi.fn(),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await expect(useCase.execute(incoming)).rejects.toThrow(
      `JobPosting not found: ${existingPublication.jobPostingId}`,
    );

    expect(jobPostings.findById).toHaveBeenCalledOnce();
    expect(jobPostings.save).not.toHaveBeenCalled();
    expect(publications.save).not.toHaveBeenCalled();
    expect(publications.findByJobPostingId).not.toHaveBeenCalled();
  });

  it("keeps a job posting open when another publication is still available", async () => {
    const firstSeenAt = new Date("2026-12-20T10:00:00.000Z");
    const observedAt = new Date("2026-12-29T10:00:00.000Z");

    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/updated",
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("CLOSED"),
      observedAt,
    };

    const existingPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      status: JobPostingStatus.create("OPEN"),
    });

    const existingPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: existingPosting.id,
      source: incoming.source,
      externalId: incoming.externalId,
      sourceUrl: "https://www.adzuna.com/details/original",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt,
    });

    const otherPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: existingPosting.id,
      source: incoming.source,
      externalId: ExternalJobId.create("adzuna-456"),
      sourceUrl: "https://www.adzuna.com/details/456",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt,
    });

    const jobPostings = {
      save: vi.fn(),
      findById: vi.fn().mockResolvedValue(existingPosting),
    };

    const publications = {
      save: vi.fn(),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(existingPublication),
      findByJobPostingId: vi
        .fn()
        .mockResolvedValue([existingPublication, otherPublication]),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await useCase.execute(incoming);

    expect(existingPublication.publicationStatus.value).toBe("CLOSED");
    expect(existingPublication.availabilityStatus.value).toBe("AVAILABLE");

    expect(otherPublication.publicationStatus.value).toBe("OPEN");
    expect(otherPublication.availabilityStatus.value).toBe("AVAILABLE");

    expect(publications.findByJobPostingId).toHaveBeenCalledOnce();
    expect(existingPosting.status.value).toBe("OPEN");
    expect(jobPostings.save).toHaveBeenCalledOnce();
  });

  it("propagates publication persistence errors", async () => {
    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/123",
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt: new Date("2026-12-29T10:00:00.000Z"),
    };

    const persistenceError = new Error("Publication persistence failed");

    const jobPostings = {
      save: vi.fn().mockResolvedValue(undefined),
      findById: vi.fn(),
    };

    const publications = {
      save: vi.fn().mockRejectedValue(persistenceError),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(null),
      findByJobPostingId: vi.fn(),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await expect(useCase.execute(incoming)).rejects.toThrow(
      "Publication persistence failed",
    );

    expect(jobPostings.save).toHaveBeenCalledOnce();
    expect(publications.save).toHaveBeenCalledOnce();
  });

  it("processes observations with the same timestamp as lastSeenAt", async () => {
    const timestamp = new Date("2026-12-29T10:00:00.000Z");

    const incoming = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://www.adzuna.com/details/updated",
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("CLOSED"),
      observedAt: timestamp,
    };

    const existingPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Software Developer"),
      companyName: CompanyName.create("Example Oy"),
      description: JobDescription.create("A software development position."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      status: JobPostingStatus.create("OPEN"),
    });

    const existingPublication = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: existingPosting.id,
      source: incoming.source,
      externalId: incoming.externalId,
      sourceUrl: "https://www.adzuna.com/details/original",
      publicationStatus: PublicationStatus.create("OPEN"),
      firstSeenAt: timestamp,
    });

    existingPublication.updatePublicationStatus(
      PublicationStatus.create("OPEN"),
      timestamp,
    );

    const jobPostings = {
      save: vi.fn(),
      findById: vi.fn().mockResolvedValue(existingPosting),
    };

    const publications = {
      save: vi.fn(),
      findBySourceAndExternalId: vi.fn().mockResolvedValue(existingPublication),
      findByJobPostingId: vi.fn().mockResolvedValue([existingPublication]),
    };

    const unitOfWork = {
      execute: vi.fn(
        async (
          operation: (repositories: {
            jobPostings: typeof jobPostings;
            publications: typeof publications;
          }) => Promise<unknown>,
        ) => operation({ jobPostings, publications }),
      ),
    };

    const useCase = new ReconcileJobPublication(unitOfWork as never);

    await useCase.execute(incoming);

    expect(existingPublication.sourceUrl).toBe(incoming.sourceUrl);
    expect(existingPublication.publicationStatus.value).toBe("CLOSED");
    expect(existingPublication.lastSeenAt).toEqual(timestamp);

    expect(publications.save).toHaveBeenCalledOnce();
    expect(jobPostings.save).toHaveBeenCalledOnce();
    expect(existingPosting.status.value).toBe("CLOSED");
  });
});
