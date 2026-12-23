import { IncomingJobPublication } from "../models/IncomingJobPublication";
import { JobSearchCriteria } from "../queries/JobSearchCriteria";

export interface JobSource {
  fetch(
    criteria: JobSearchCriteria,
  ): Promise<readonly IncomingJobPublication[]>;
}
