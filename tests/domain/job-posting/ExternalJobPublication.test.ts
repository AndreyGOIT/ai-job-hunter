import { describe, expect, it } from "vitest";

import { ExternalJobPublication } from "../../../src/domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";
import { AvailabilityStatus } from "../../../src/domain/job-posting/value-objects/AvailabilityStatus";

describe("ExternalJobPublication Aggregate", () => {
  const id = ExternalJobPublicationId.create();
  const jobPostingId = JobPostingId.create();
  const source = JobPostingSource.create("ADZUNA");
  const externalId = ExternalJobId.create("123456");
  const publicationStatus = PublicationStatus.create("OPEN");
  const firstSeenAt = new Date("2026-12-22T08:00:00.000Z");
  const sourceUrl = "https://www.adzuna.com/details/123456";

  const createPublication = () =>
    ExternalJobPublication.create({
      id,
      jobPostingId,
      source,
      externalId,
      publicationStatus,
      firstSeenAt,
      sourceUrl,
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

  it("returns its source URL", () => {
    const publication = createPublication();

    expect(publication.sourceUrl).toBe(sourceUrl);
  });

  it("updates its source URL without changing publication state", () => {
    const publication = createPublication();
    const unavailableAt = new Date("2026-12-22T10:00:00.000Z");

    publication.markUnavailable(unavailableAt);

    const originalLastSeenAt = publication.lastSeenAt;
    const originalUnavailableAt = publication.unavailableAt;
    const updatedSourceUrl = "https://www.adzuna.com/details/654321";

    publication.updateSourceUrl(updatedSourceUrl);

    expect(publication.sourceUrl).toBe(updatedSourceUrl);
    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.availabilityStatus.value).toBe("UNAVAILABLE");
    expect(publication.lastSeenAt).toEqual(originalLastSeenAt);
    expect(publication.unavailableAt).toEqual(originalUnavailableAt);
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
      sourceUrl,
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
        sourceUrl,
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
      sourceUrl,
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

  describe("reconstitute", () => {
    const reconstitutedProps = {
      id,
      jobPostingId,
      source,
      externalId,
      publicationStatus,
      availabilityStatus: AvailabilityStatus.create("UNAVAILABLE"),
      firstSeenAt: new Date("2026-12-20T08:00:00.000Z"),
      lastSeenAt: new Date("2026-12-22T08:00:00.000Z"),
      unavailableAt: new Date("2026-12-22T10:00:00.000Z"),
      sourceUrl,
    };

    it("restores an unavailable publication with its complete state", () => {
      const publication =
        ExternalJobPublication.reconstitute(reconstitutedProps);

      expect(publication.id.equals(id)).toBe(true);
      expect(publication.jobPostingId.equals(jobPostingId)).toBe(true);
      expect(publication.source.equals(source)).toBe(true);
      expect(publication.externalId.equals(externalId)).toBe(true);
      expect(publication.publicationStatus.equals(publicationStatus)).toBe(
        true,
      );
      expect(publication.availabilityStatus.value).toBe("UNAVAILABLE");
      expect(publication.firstSeenAt).toEqual(reconstitutedProps.firstSeenAt);
      expect(publication.lastSeenAt).toEqual(reconstitutedProps.lastSeenAt);
      expect(publication.unavailableAt).toEqual(
        reconstitutedProps.unavailableAt,
      );
      expect(publication.sourceUrl).toBe(sourceUrl);
    });

    it("restores an available publication without an unavailableAt timestamp", () => {
      const props = {
        ...reconstitutedProps,
        availabilityStatus: AvailabilityStatus.create("AVAILABLE"),
        unavailableAt: null,
      };

      const publication = ExternalJobPublication.reconstitute(props);

      expect(publication.availabilityStatus.value).toBe("AVAILABLE");
      expect(publication.unavailableAt).toBeNull();
    });

    it("does not retain references to input dates", () => {
      const props = {
        ...reconstitutedProps,
        firstSeenAt: new Date(reconstitutedProps.firstSeenAt),
        lastSeenAt: new Date(reconstitutedProps.lastSeenAt),
        unavailableAt: new Date(reconstitutedProps.unavailableAt),
      };

      const publication = ExternalJobPublication.reconstitute(props);

      props.firstSeenAt.setFullYear(2030);
      props.lastSeenAt.setFullYear(2030);
      props.unavailableAt.setFullYear(2030);

      expect(publication.firstSeenAt).toEqual(
        new Date("2026-12-20T08:00:00.000Z"),
      );
      expect(publication.lastSeenAt).toEqual(
        new Date("2026-12-22T08:00:00.000Z"),
      );
      expect(publication.unavailableAt).toEqual(
        new Date("2026-12-22T10:00:00.000Z"),
      );
    });

    it("rejects firstSeenAt later than lastSeenAt", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          firstSeenAt: new Date("2026-12-23T08:00:00.000Z"),
        }),
      ).toThrow("firstSeenAt cannot be later than lastSeenAt.");
    });

    it("rejects an unavailable publication without unavailableAt", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          unavailableAt: null,
        }),
      ).toThrow("Unavailable publication must have unavailableAt.");
    });

    it("rejects an available publication with unavailableAt", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          availabilityStatus: AvailabilityStatus.create("AVAILABLE"),
        }),
      ).toThrow("Available publication cannot have unavailableAt.");
    });

    it("rejects invalid publication dates", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          firstSeenAt: new Date("invalid"),
        }),
      ).toThrow("Invalid publication date.");

      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          lastSeenAt: new Date("invalid"),
        }),
      ).toThrow("Invalid publication date.");
    });

    it("rejects an invalid unavailableAt date", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          unavailableAt: new Date("invalid"),
        }),
      ).toThrow("Invalid unavailableAt date.");
    });

    it("rejects unavailableAt earlier than lastSeenAt", () => {
      expect(() =>
        ExternalJobPublication.reconstitute({
          ...reconstitutedProps,
          unavailableAt: new Date("2026-12-22T07:00:00.000Z"),
        }),
      ).toThrow("unavailableAt cannot precede lastSeenAt.");
    });
  });
});
