
import { describe, expect, it } from "vitest";

import { JobSource } from "../../../../src/application/job-posting/ports/JobSource";
import { IncomingJobPublication } from "../../../../src/application/job-posting/models/IncomingJobPublication";
import { FetchIncomingJobPublications } from "../../../../src/application/job-posting/use-cases/FetchIncomingJobPublications";
import { CompanyName } from "../../../../src/domain/job-posting/value-objects/CompanyName";
import { ExternalJobId } from "../../../../src/domain/job-posting/value-objects/ExternalJobId";
import { JobDescription } from "../../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingSource } from "../../../../src/domain/job-posting/value-objects/JobPostingSource";
import { JobTitle } from "../../../../src/domain/job-posting/value-objects/JobTitle";
import { PublicationStatus } from "../../../../src/domain/job-posting/value-objects/PublicationStatus";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { JobSearchCriteria } from "../../../../src/application/job-posting/queries/JobSearchCriteria";

class FakeJobSource implements JobSource {
  public receivedCriteria: JobSearchCriteria | undefined;

  public constructor(
    private readonly publications: readonly IncomingJobPublication[],
  ) {}

  public async fetch(
    criteria: JobSearchCriteria,
  ): Promise<readonly IncomingJobPublication[]> {
    this.receivedCriteria = criteria;
    return this.publications;
  }
}

describe("FetchIncomingJobPublications", () => {
  it("returns publications fetched from the job source", async () => {
    const observedAt = new Date("2026-12-23T08:00:00.000Z");

    const firstPublication: IncomingJobPublication = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-123"),
      sourceUrl: "https://example.com/jobs/123",
      title: JobTitle.create("Full Stack Developer"),
      companyName: CompanyName.create("Acme Oy"),
      description: JobDescription.create("Build web applications."),
      location: JobLocation.create("Helsinki"),
      employmentType: EmploymentType.create("FULL_TIME"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt,
    };

    const secondPublication: IncomingJobPublication = {
      source: JobPostingSource.create("ADZUNA"),
      externalId: ExternalJobId.create("adzuna-456"),
      sourceUrl: "https://example.com/jobs/456",
      title: JobTitle.create("Backend Developer"),
      companyName: CompanyName.create("Example Company"),
      description: JobDescription.create("Build backend services."),
      location: JobLocation.create("Espoo"),
      employmentType: EmploymentType.create("CONTRACT"),
      workMode: undefined,
      publicationStatus: PublicationStatus.create("OPEN"),
      observedAt,
    };

    const jobSource = new FakeJobSource([
      firstPublication,
      secondPublication,
    ]);

    const useCase = new FetchIncomingJobPublications(jobSource);

    const criteria = JobSearchCriteria.create({
      keywords: "full stack developer",
    });

    const publications = await useCase.execute(criteria);

    expect(publications).toEqual([
      firstPublication,
      secondPublication,
    ]);
    expect(jobSource.receivedCriteria).toBe(criteria);
  });
});
