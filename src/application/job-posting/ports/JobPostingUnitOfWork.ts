
import { ExternalJobPublicationRepository } from "./ExternalJobPublicationRepository";
import { JobPostingRepository } from "./JobPostingRepository";

export interface JobPostingUnitOfWork {
  execute<T>(
    operation: (repositories: {
      jobPostings: JobPostingRepository;
      publications: ExternalJobPublicationRepository;
    }) => Promise<T>,
  ): Promise<T>;
}
