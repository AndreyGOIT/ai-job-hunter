import type { JobPostingUnitOfWork } from "../../application/job-posting/ports/JobPostingUnitOfWork";
import type { JobPostingRepository } from "../../application/job-posting/ports/JobPostingRepository";
import type { ExternalJobPublicationRepository } from "../../application/job-posting/ports/ExternalJobPublicationRepository";
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";
import { PrismaJobPostingRepository } from "./PrismaJobPostingRepository";
import { PrismaExternalJobPublicationRepository } from "./PrismaExternalJobPublicationRepository";

export class PrismaJobPostingUnitOfWork implements JobPostingUnitOfWork {
  private readonly client: PrismaClient;

  constructor(client?: PrismaClient) {
    this.client = client ?? getPrismaClient();
  }

  public execute<T>(
    operation: (repositories: {
      jobPostings: JobPostingRepository;
      publications: ExternalJobPublicationRepository;
    }) => Promise<T>,
  ): Promise<T> {
    return this.client.$transaction(async (transaction) => {
      const jobPostings = new PrismaJobPostingRepository(transaction);
      const publications = new PrismaExternalJobPublicationRepository(
        transaction,
      );

      return operation({
        jobPostings,
        publications,
      });
    });
  }
}
