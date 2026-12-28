import { JobPosting } from "../../../domain/job-posting/entities/JobPosting";
import { JobPostingId } from "../../../domain/job-posting/value-objects/JobPostingId";

export interface JobPostingRepository {
  save(posting: JobPosting): Promise<void>;

  findById(id: JobPostingId): Promise<JobPosting | null>;
}
