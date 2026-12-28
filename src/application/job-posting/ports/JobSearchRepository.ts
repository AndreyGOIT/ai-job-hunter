import { JobSearchResult } from "../models/JobSearchResult";
import { JobSearchCriteria } from "../queries/JobSearchCriteria";

export interface JobSearchRepository {
  search(
    criteria: JobSearchCriteria,
  ): Promise<readonly JobSearchResult[]>;
}
