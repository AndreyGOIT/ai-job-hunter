import { JobPosting } from "../../../domain/job-posting/entities/JobPosting";
import { JobSearchCriteria } from "../queries/JobSearchCriteria";

export interface JobPostingRepository {
  search(
    criteria: JobSearchCriteria,
  ): Promise<readonly JobPosting[]>;
}
