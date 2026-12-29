import { describe, expect, it } from "vitest";

import { ExternalJobPublication } from "../../../../src/domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../../src/domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../../../src/domain/job-posting/value-objects/PublicationStatus";

import { DetermineJobPostingStatus } from "../../../../src/application/job-posting/policies/DetermineJobPostingStatus";

describe("DetermineJobPostingStatus", () => {
  const createPublication = (
    status: "OPEN" | "CLOSED" = "OPEN",
  ) =>
    ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId: JobPostingId.create(),
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create(crypto.randomUUID()),
      sourceUrl: "https://example.com/job",
      publicationStatus: PublicationStatus.create(status),
      firstSeenAt: new Date("2026-12-29T08:00:00.000Z"),
    });

  it("returns CLOSED when there are no publications", () => {
    const result = DetermineJobPostingStatus([]);

    expect(result.value).toBe("CLOSED");
  });

  it("returns OPEN when at least one publication is OPEN and AVAILABLE", () => {
    const publication = createPublication("OPEN");

    const result = DetermineJobPostingStatus([publication]);

    expect(result.value).toBe("OPEN");
  });

  it("returns CLOSED when all publications are UNAVAILABLE", () => {
    const publication = createPublication("OPEN");

    publication.markUnavailable(
      new Date("2026-12-29T10:00:00.000Z"),
    );

    const result = DetermineJobPostingStatus([publication]);

    expect(result.value).toBe("CLOSED");
  });

  it("returns CLOSED when all publications have CLOSED publication status", () => {
    const publication = createPublication("CLOSED");

    const result = DetermineJobPostingStatus([publication]);

    expect(result.value).toBe("CLOSED");
  });

  it("returns OPEN when at least one publication is OPEN and AVAILABLE among unavailable publications", () => {
    const unavailablePublication = createPublication("OPEN");
    unavailablePublication.markUnavailable(
      new Date("2026-12-29T10:00:00.000Z"),
    );

    const availablePublication = createPublication("OPEN");

    const result = DetermineJobPostingStatus([
      unavailablePublication,
      availablePublication,
    ]);

    expect(result.value).toBe("OPEN");
  });
});
