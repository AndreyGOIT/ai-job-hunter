import { JobSearchResult } from "../models/JobSearchResult";
import { JobSearchRepository } from "../ports/JobSearchRepository";
import { ProfessionalProfile } from "../../../domain/profile/entities/ProfessionalProfile";
import { BuildJobSearchCriteria } from "./BuildJobSearchCriteria";

export class SearchJobs {
  public constructor(
    private readonly buildJobSearchCriteria: BuildJobSearchCriteria,
    private readonly jobSearchRepository: JobSearchRepository,
  ) {}

  public async execute(
    profile: ProfessionalProfile,
  ): Promise<readonly JobSearchResult[]> {
    const criteria = this.buildJobSearchCriteria.execute(profile);

    return this.jobSearchRepository.search(criteria);
  }
}
