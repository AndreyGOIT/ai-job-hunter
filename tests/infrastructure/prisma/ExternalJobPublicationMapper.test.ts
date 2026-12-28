
import { describe, expect, it } from "vitest";

import { ExternalJobPublicationMapper } from "../../../src/infrastructure/prisma/ExternalJobPublicationMapper";
import { ExternalJobPublication } from "../../../src/domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";
import { AvailabilityStatus } from "../../../src/domain/job-posting/value-objects/AvailabilityStatus";

describe("ExternalJobPublicationMapper", () => {
  const mapper = new ExternalJobPublicationMapper();

  const record = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    jobPostingId: "550e8400-e29b-41d4-a716-446655440001",
    source: "ADZUNA",
    externalId: "123456",
    sourceUrl: "https://www.adzuna.com/details/123456",
    publicationStatus: "OPEN",
    availabilityStatus: "UNAVAILABLE",
    firstSeenAt: new Date("2026-12-20T08:00:00.000Z"),
    lastSeenAt: new Date("2026-12-22T08:00:00.000Z"),
    unavailableAt: new Date("2026-12-22T10:00:00.000Z"),
  } as const;

  it("maps a Prisma record into an unavailable ExternalJobPublication", () => {
    const publication = mapper.toDomain(record);

    expect(publication).toBeInstanceOf(ExternalJobPublication);
    expect(publication.id.value).toBe(record.id);
    expect(publication.jobPostingId.value).toBe(record.jobPostingId);
    expect(publication.source.value).toBe(record.source);
    expect(publication.externalId.value).toBe(record.externalId);
    expect(publication.sourceUrl).toBe(record.sourceUrl);
    expect(publication.publicationStatus.value).toBe(
      record.publicationStatus,
    );
    expect(publication.availabilityStatus.value).toBe(
      record.availabilityStatus,
    );
    expect(publication.firstSeenAt).toEqual(record.firstSeenAt);
    expect(publication.lastSeenAt).toEqual(record.lastSeenAt);
    expect(publication.unavailableAt).toEqual(record.unavailableAt);
  });

  it("maps a Prisma record with null unavailableAt into an available publication", () => {
    const publication = mapper.toDomain({
      ...record,
      availabilityStatus: "AVAILABLE",
      unavailableAt: null,
    });

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
  });

  it("maps an ExternalJobPublication into persistence data", () => {
    const publication = ExternalJobPublication.reconstitute({
      id: ExternalJobPublicationId.from(record.id),
      jobPostingId: JobPostingId.from(record.jobPostingId),
      source: JobPostingSource.create(record.source),
      externalId: ExternalJobId.from(record.externalId),
      sourceUrl: record.sourceUrl,
      publicationStatus: PublicationStatus.create(record.publicationStatus),
      availabilityStatus: AvailabilityStatus.create(
        record.availabilityStatus,
      ),
      firstSeenAt: record.firstSeenAt,
      lastSeenAt: record.lastSeenAt,
      unavailableAt: record.unavailableAt,
    });

    expect(mapper.toPersistence(publication)).toEqual(record);
  });
});
