import { IncomingJobPublication } from "../../application/job-posting/models/IncomingJobPublication";
import { CompanyName } from "../../domain/job-posting/value-objects/CompanyName";
import { ExternalJobId } from "../../domain/job-posting/value-objects/ExternalJobId";
import { JobDescription } from "../../domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../domain/job-posting/value-objects/JobLocation";
import { JobPostingSource } from "../../domain/job-posting/value-objects/JobPostingSource";
import { JobTitle } from "../../domain/job-posting/value-objects/JobTitle";
import { PublicationStatus } from "../../domain/job-posting/value-objects/PublicationStatus";
import { EmploymentType } from "../../domain/profile/value-objects/EmploymentType";

type AdzunaJob = {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  contract_type: string;
  contract_time?: string;
  company: { display_name: string };
  location: { area: string[]; display_name: string };
};

export class AdzunaJobPostingMapper {
  public map(
    job: AdzunaJob,
    observedAt: Date,
  ): IncomingJobPublication {
    return {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create(job.id),
      sourceUrl: job.redirect_url,
      title: JobTitle.create(job.title),
      companyName: CompanyName.create(job.company.display_name),
      description: JobDescription.create(job.description),
      location: JobLocation.create(job.location.display_name),
      employmentType: EmploymentType.create(this.mapEmploymentType(job)),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt,
    };
  }

  private mapEmploymentType(job: AdzunaJob): string {
    if (job.contract_time === "part_time") return "PART_TIME";
    if (job.contract_time === "full_time") return "FULL_TIME";
    if (job.contract_type === "contract") return "CONTRACT";
    if (job.contract_type === "part_time") return "PART_TIME";
    if (job.contract_type === "full_time") return "FULL_TIME";
    if (job.contract_type === "permanent") return "FULL_TIME";

    throw new Error(
      `Unsupported Adzuna contract type: ${job.contract_type}`,
    );
  }
}
