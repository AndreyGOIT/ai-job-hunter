
import { IncomingJobPublication } from "../models/IncomingJobPublication";
import { JobSearchCriteria } from "../queries/JobSearchCriteria";
import { JobSource } from "../ports/JobSource";

export class FetchIncomingJobPublications {
  public constructor(private readonly jobSource: JobSource) {}

  public async execute(
    criteria: JobSearchCriteria,
  ): Promise<readonly IncomingJobPublication[]> {
    return this.jobSource.fetch(criteria);
  }
}
