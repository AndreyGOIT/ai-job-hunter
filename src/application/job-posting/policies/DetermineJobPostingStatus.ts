import { ExternalJobPublication } from "../../../domain/job-posting/entities/ExternalJobPublication";
import { JobPostingStatus } from "../../../domain/job-posting/value-objects/JobPostingStatus";

export function DetermineJobPostingStatus(
  publications: readonly ExternalJobPublication[],
): JobPostingStatus {
  const hasOpenPublication = publications.some(
    (publication) =>
      publication.publicationStatus.value === "OPEN" &&
      publication.availabilityStatus.value === "AVAILABLE",
  );

  return JobPostingStatus.create(
    hasOpenPublication ? "OPEN" : "CLOSED",
  );
}
