import { ExternalJobPublication } from "../../../domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobId } from "../../../domain/job-posting/value-objects/ExternalJobId";
import { JobPostingId } from "../../../domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../../domain/job-posting/value-objects/JobPostingSource";

export interface ExternalJobPublicationRepository {
  save(publication: ExternalJobPublication): Promise<void>;

  findBySourceAndExternalId(
    source: JobPostingSource,
    externalId: ExternalJobId,
  ): Promise<ExternalJobPublication | null>;

  findByJobPostingId(
    jobPostingId: JobPostingId,
  ): Promise<readonly ExternalJobPublication[]>;
}
