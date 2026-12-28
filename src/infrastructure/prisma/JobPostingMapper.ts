import { JobPosting } from "../../domain/job-posting/entities/JobPosting";
import { JobPostingId } from "../../domain/job-posting/value-objects/JobPostingId";
import { JobTitle } from "../../domain/job-posting/value-objects/JobTitle";
import { CompanyName } from "../../domain/job-posting/value-objects/CompanyName";
import { JobDescription } from "../../domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../domain/job-posting/value-objects/JobLocation";
import { JobPostingStatus } from "../../domain/job-posting/value-objects/JobPostingStatus";
import { EmploymentType } from "../../domain/profile/value-objects/EmploymentType";
import { WorkMode } from "../../domain/profile/value-objects/WorkMode";
import type { JobPostingModel } from "../../generated/prisma/models/JobPosting";

export type JobPostingPersistenceData = Pick<
  JobPostingModel,
  | "id"
  | "title"
  | "companyName"
  | "description"
  | "location"
  | "employmentType"
  | "workMode"
  | "status"
>;

export class JobPostingMapper {
  public toDomain(record: JobPostingPersistenceData): JobPosting {
    return JobPosting.create({
      id: JobPostingId.from(record.id),
      title: JobTitle.create(record.title),
      companyName: CompanyName.create(record.companyName),
      description: JobDescription.create(record.description),
      location: JobLocation.create(record.location),
      employmentType: EmploymentType.create(record.employmentType),
      workMode:
        record.workMode === null
          ? undefined
          : WorkMode.create(record.workMode),
      status: JobPostingStatus.create(record.status),
    });
  }

  public toPersistence(
    posting: JobPosting,
  ): JobPostingPersistenceData {
    return {
      id: posting.id.value,
      title: posting.title.value,
      companyName: posting.companyName.value,
      description: posting.description.value,
      location: posting.location.value,
      employmentType: posting.employmentType.value,
      workMode: posting.workMode?.value ?? null,
      status: posting.status.value,
    };
  }
}
