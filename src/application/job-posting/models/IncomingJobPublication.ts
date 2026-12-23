
import { CompanyName } from "../../../domain/job-posting/value-objects/CompanyName";
import { ExternalJobId } from "../../../domain/job-posting/value-objects/ExternalJobId";
import { JobDescription } from "../../../domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../domain/job-posting/value-objects/JobLocation";
import { JobPostingSource } from "../../../domain/job-posting/value-objects/JobPostingSource";
import { JobTitle } from "../../../domain/job-posting/value-objects/JobTitle";
import { PublicationStatus } from "../../../domain/job-posting/value-objects/PublicationStatus";
import { EmploymentType } from "../../../domain/profile/value-objects/EmploymentType";
import { WorkMode } from "../../../domain/profile/value-objects/WorkMode";

export type IncomingJobPublication = {
  readonly source: JobPostingSource;
  readonly externalId: ExternalJobId;
  readonly sourceUrl: string;
  readonly title: JobTitle;
  readonly companyName: CompanyName;
  readonly description: JobDescription;
  readonly location: JobLocation;
  readonly employmentType: EmploymentType;
  readonly workMode: WorkMode | undefined;
  readonly publicationStatus: PublicationStatus;
  readonly observedAt: Date;
};
