import type { IncomingJobPublication } from "../models/IncomingJobPublication";
import type { JobPostingUnitOfWork } from "../ports/JobPostingUnitOfWork";

import { JobPosting } from "../../../domain/job-posting/entities/JobPosting";
import { ExternalJobPublication } from "../../../domain/job-posting/entities/ExternalJobPublication";
import { JobPostingId } from "../../../domain/job-posting/value-objects/JobPostingId";
import { ExternalJobPublicationId } from "../../../domain/job-posting/value-objects/ExternalJobPublicationId";

import { DetermineJobPostingStatus } from "../policies/DetermineJobPostingStatus";

export class ReconcileJobPublication {
  public constructor(private readonly unitOfWork: JobPostingUnitOfWork) {}

  public async execute(incoming: IncomingJobPublication): Promise<void> {
    await this.unitOfWork.execute(async ({ jobPostings, publications }) => {
      const existingPublication = await publications.findBySourceAndExternalId(
        incoming.source,
        incoming.externalId,
      );

      if (existingPublication) {
        // Ignore stale observations.
        if (
          incoming.observedAt.getTime() <
          existingPublication.lastSeenAt.getTime()
        ) {
          return;
        }

        const posting = await jobPostings.findById(
          existingPublication.jobPostingId,
        );

        if (!posting) {
          throw new Error(
            `JobPosting not found: ${existingPublication.jobPostingId}`,
          );
        }

        existingPublication.updateSourceUrl(incoming.sourceUrl);

        existingPublication.updatePublicationStatus(
          incoming.publicationStatus,
          incoming.observedAt,
        );

        await publications.save(existingPublication);

        const relatedPublications = await publications.findByJobPostingId(
          posting.id,
        );

        posting.updateStatus(DetermineJobPostingStatus(relatedPublications));

        await jobPostings.save(posting);

        return;
      }

      const publication = ExternalJobPublication.create({
        id: ExternalJobPublicationId.create(),
        jobPostingId: JobPostingId.create(),
        source: incoming.source,
        externalId: incoming.externalId,
        sourceUrl: incoming.sourceUrl,
        publicationStatus: incoming.publicationStatus,
        firstSeenAt: incoming.observedAt,
      });

      const posting = JobPosting.create({
        id: publication.jobPostingId,
        title: incoming.title,
        companyName: incoming.companyName,
        description: incoming.description,
        status: DetermineJobPostingStatus([publication]),
        location: incoming.location,
        employmentType: incoming.employmentType,
        workMode: incoming.workMode,
      });

      await jobPostings.save(posting);
      await publications.save(publication);
    });
  }
}
