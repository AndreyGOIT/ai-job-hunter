import { ExternalJobPublication } from "../../domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobPublicationId } from "../../domain/job-posting/value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../../domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../domain/job-posting/value-objects/JobPostingSource";
import { ExternalJobId } from "../../domain/job-posting/value-objects/ExternalJobId";
import { PublicationStatus } from "../../domain/job-posting/value-objects/PublicationStatus";
import { AvailabilityStatus } from "../../domain/job-posting/value-objects/AvailabilityStatus";
import type { ExternalJobPublicationModel } from "../../generated/prisma/models/ExternalJobPublication";

export type ExternalJobPublicationPersistenceData = Pick<
  ExternalJobPublicationModel,
  | "id"
  | "jobPostingId"
  | "source"
  | "externalId"
  | "sourceUrl"
  | "publicationStatus"
  | "availabilityStatus"
  | "firstSeenAt"
  | "lastSeenAt"
  | "unavailableAt"
>;

export class ExternalJobPublicationMapper {
  public toDomain(
    record: ExternalJobPublicationPersistenceData,
  ): ExternalJobPublication {
    return ExternalJobPublication.reconstitute({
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
  }

  public toPersistence(
    publication: ExternalJobPublication,
  ): ExternalJobPublicationPersistenceData {
    return {
      id: publication.id.value,
      jobPostingId: publication.jobPostingId.value,
      source: publication.source.value,
      externalId: publication.externalId.value,
      sourceUrl: publication.sourceUrl,
      publicationStatus: publication.publicationStatus.value,
      availabilityStatus: publication.availabilityStatus.value,
      firstSeenAt: publication.firstSeenAt,
      lastSeenAt: publication.lastSeenAt,
      unavailableAt: publication.unavailableAt,
    };
  }
}
