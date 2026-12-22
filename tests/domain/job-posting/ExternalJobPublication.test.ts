import { describe, expect, it } from "vitest";

import { ExternalJobPublication } from "../../../src/domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";

describe("ExternalJobPublication Aggregate", () => {
  const id = ExternalJobPublicationId.create();
  const jobPostingId = JobPostingId.create();
  const source = JobPostingSource.create("ADZUNA");
  const externalId = ExternalJobId.create("123456");
  const publicationStatus = PublicationStatus.create("OPEN");
  const firstSeenAt = new Date("2026-12-22T08:00:00.000Z");

  const createPublication = () =>
    ExternalJobPublication.create({
      id,
      jobPostingId,
      source,
      externalId,
      publicationStatus,
      firstSeenAt,
    });

  it("creates an external job publication", () => {
    const publication = createPublication();

    expect(publication).toBeInstanceOf(ExternalJobPublication);
  });

  it("returns its id", () => {
    const publication = createPublication();

    expect(publication.id.equals(id)).toBe(true);
  });

  it("returns its job posting id", () => {
    const publication = createPublication();

    expect(publication.jobPostingId.equals(jobPostingId)).toBe(true);
  });

  it("returns its source", () => {
    const publication = createPublication();

    expect(publication.source.equals(source)).toBe(true);
  });

  it("returns its external id", () => {
    const publication = createPublication();

    expect(publication.externalId.equals(externalId)).toBe(true);
  });

  it("returns its publication status", () => {
    const publication = createPublication();

    expect(publication.publicationStatus.equals(publicationStatus)).toBe(true);
  });

  it("initializes availability status as AVAILABLE", () => {
    const publication = createPublication();

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
  });

  it("initializes firstSeenAt and lastSeenAt with the same timestamp", () => {
    const publication = createPublication();

    expect(publication.firstSeenAt.getTime()).toBe(firstSeenAt.getTime());
    expect(publication.lastSeenAt.getTime()).toBe(firstSeenAt.getTime());
  });

  it("initializes unavailableAt as null", () => {
    const publication = createPublication();

    expect(publication.unavailableAt).toBeNull();
  });

  it("does not retain the original firstSeenAt Date reference", () => {
    const inputDate = new Date("2026-12-22T08:00:00.000Z");

    const publication = ExternalJobPublication.create({
      id,
      jobPostingId,
      source,
      externalId,
      publicationStatus,
      firstSeenAt: inputDate,
    });

    inputDate.setFullYear(2030);

    expect(publication.firstSeenAt.getTime()).toBe(
      new Date("2026-12-22T08:00:00.000Z").getTime(),
    );
  });

  it("does not expose its internal firstSeenAt Date reference", () => {
    const publication = createPublication();

    const returnedDate = publication.firstSeenAt;
    returnedDate.setFullYear(2030);

    expect(publication.firstSeenAt.getTime()).toBe(firstSeenAt.getTime());
  });

  it("does not expose its internal lastSeenAt Date reference", () => {
    const publication = createPublication();

    const returnedDate = publication.lastSeenAt;
    returnedDate.setFullYear(2030);

    expect(publication.lastSeenAt.getTime()).toBe(firstSeenAt.getTime());
  });

  it("rejects an invalid firstSeenAt date", () => {
    expect(() =>
      ExternalJobPublication.create({
        id,
        jobPostingId,
        source,
        externalId,
        publicationStatus,
        firstSeenAt: new Date("invalid"),
      }),
    ).toThrow("Invalid firstSeenAt date.");
  });

  it("considers publications with the same id equal", () => {
    const first = createPublication();
    const second = createPublication();

    expect(first.equals(second)).toBe(true);
  });

  it("considers publications with different ids not equal", () => {
    const first = createPublication();

    const second = ExternalJobPublication.create({
      id: ExternalJobPublicationId.create(),
      jobPostingId,
      source,
      externalId,
      publicationStatus,
      firstSeenAt,
    });

    expect(first.equals(second)).toBe(false);
  });

  it("marks a publication as UNAVAILABLE", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T10:00:00.000Z");

    publication.markUnavailable(unavailableAt);

    expect(publication.availabilityStatus.value).toBe("UNAVAILABLE");
    expect(publication.unavailableAt).toEqual(unavailableAt);
    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.lastSeenAt).toEqual(firstSeenAt);
  });

  it("does not retain the original unavailableAt Date reference", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T09:00:00.000Z");

    publication.markUnavailable(unavailableAt);

    unavailableAt.setFullYear(2000);

    expect(publication.unavailableAt).toEqual(
      new Date("2026-12-22T09:00:00.000Z"),
    );
  });

  it("does not expose its internal unavailableAt Date reference", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T09:00:00.000Z");

    publication.markUnavailable(unavailableAt);

    const returnedDate = publication.unavailableAt;
    returnedDate?.setFullYear(2000);

    expect(publication.unavailableAt).toEqual(unavailableAt);
  });

  it("preserves unavailableAt when marked UNAVAILABLE again", () => {
    const publication = createPublication();
    const firstUnavailableAt = new Date("2026-12-22T10:00:00.000Z");
    const secondUnavailableAt = new Date("2026-12-22T11:00:00.000Z");

    publication.markUnavailable(firstUnavailableAt);
    publication.markUnavailable(secondUnavailableAt);

    expect(publication.unavailableAt).toEqual(firstUnavailableAt);
    expect(publication.lastSeenAt).toEqual(firstSeenAt);
  });

  it("rejects an unavailableAt timestamp earlier than lastSeenAt", () => {
    const publication = createPublication();
    const earlierDate = new Date("2026-12-22T07:00:00.000Z");

    expect(() => publication.markUnavailable(earlierDate)).toThrow(
      "unavailableAt cannot precede lastSeenAt.",
    );

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
  });

  it("rejects an invalid unavailableAt date", () => {
    const publication = createPublication();
    const invalidDate = new Date("invalid");

    expect(() => publication.markUnavailable(invalidDate)).toThrow(
      "Invalid unavailableAt date.",
    );

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
  });

  it("marks a publication as AVAILABLE again", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T10:00:00.000Z");
    const recoveredAt = new Date("2026-12-22T11:00:00.000Z");

    publication.markUnavailable(unavailableAt);
    publication.markAvailable(recoveredAt);

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
    expect(publication.lastSeenAt).toEqual(recoveredAt);
    expect(publication.firstSeenAt).toEqual(firstSeenAt);
    expect(publication.publicationStatus.value).toBe("OPEN");
  });

  it("updates lastSeenAt when marked AVAILABLE again", () => {
    const publication = createPublication();
    const observedAt = new Date("2026-12-22T09:00:00.000Z");

    publication.markAvailable(observedAt);

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
    expect(publication.lastSeenAt).toEqual(observedAt);
  });

  it("rejects an availableAt timestamp earlier than lastSeenAt", () => {
    const publication = createPublication();
    const earlierDate = new Date("2026-12-22T07:00:00.000Z");

    expect(() => publication.markAvailable(earlierDate)).toThrow(
      "availableAt cannot precede lastSeenAt.",
    );

    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.lastSeenAt).toEqual(firstSeenAt);
    expect(publication.unavailableAt).toBeNull();
  });

  it("rejects an availableAt timestamp earlier than unavailableAt", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T10:00:00.000Z");
    const earlierRecoveryAt = new Date("2026-12-22T09:00:00.000Z");

    publication.markUnavailable(unavailableAt);

    expect(() => publication.markAvailable(earlierRecoveryAt)).toThrow(
      "availableAt cannot precede unavailableAt.",
    );

    expect(publication.availabilityStatus.value).toBe("UNAVAILABLE");
    expect(publication.unavailableAt).toEqual(unavailableAt);
    expect(publication.lastSeenAt).toEqual(firstSeenAt);
  });

  it("rejects an invalid availableAt date", () => {
    const publication = createPublication();
    const invalidDate = new Date("invalid");

    publication.markUnavailable(new Date("2026-12-22T10:00:00.000Z"));

    expect(() => publication.markAvailable(invalidDate)).toThrow(
      "Invalid availableAt date.",
    );

    expect(publication.availabilityStatus.value).toBe("UNAVAILABLE");
    expect(publication.unavailableAt).toEqual(
      new Date("2026-12-22T10:00:00.000Z"),
    );
  });

  it("updates publication status and marks the publication as AVAILABLE", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T09:00:00.000Z");
    const observedAt = new Date("2026-12-22T10:00:00.000Z");
    const newStatus = PublicationStatus.create("CLOSED");

    publication.markUnavailable(unavailableAt);
    publication.updatePublicationStatus(newStatus, observedAt);

    expect(publication.publicationStatus.value).toBe("CLOSED");
    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.unavailableAt).toBeNull();
    expect(publication.lastSeenAt).toEqual(observedAt);
  });

  it("updates lastSeenAt when publication status remains unchanged", () => {
    const publication = createPublication();
    const observedAt = new Date("2026-12-22T10:00:00.000Z");

    publication.updatePublicationStatus(
      PublicationStatus.create("OPEN"),
      observedAt,
    );

    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.lastSeenAt).toEqual(observedAt);
  });

  it("rejects an invalid observedAt date", () => {
    const publication = createPublication();
    const invalidDate = new Date("invalid");
    const newStatus = PublicationStatus.create("CLOSED");

    expect(() =>
      publication.updatePublicationStatus(newStatus, invalidDate),
    ).toThrow("Invalid observedAt date.");

    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
  });

  it("rejects an observedAt timestamp earlier than lastSeenAt", () => {
    const publication = createPublication();
    const earlierDate = new Date("2026-12-22T07:00:00.000Z");
    const newStatus = PublicationStatus.create("CLOSED");

    expect(() =>
      publication.updatePublicationStatus(newStatus, earlierDate),
    ).toThrow("observedAt cannot precede lastSeenAt.");

    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.availabilityStatus.value).toBe("AVAILABLE");
    expect(publication.lastSeenAt).toEqual(firstSeenAt);
  });

  it("reassigns the publication to another job posting", () => {
    const publication = createPublication();
    const newJobPostingId = JobPostingId.create();

    publication.reassignJobPosting(newJobPostingId);

    expect(publication.jobPostingId).toBe(newJobPostingId);
  });

  it("does nothing when reassigned to the same job posting", () => {
    const publication = createPublication();
    const originalJobPostingId = publication.jobPostingId;

    publication.reassignJobPosting(originalJobPostingId);

    expect(publication.jobPostingId).toBe(originalJobPostingId);
  });
});
