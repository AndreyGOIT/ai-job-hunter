
import { describe, expect, it } from "vitest";

import { JobSearchResult } from "../../../../src/application/job-posting/models/JobSearchResult";
import { JobSearchRepository } from "../../../../src/application/job-posting/ports/JobSearchRepository";
import { JobSearchCriteria } from "../../../../src/application/job-posting/queries/JobSearchCriteria";
import { BuildJobSearchCriteria } from "../../../../src/application/job-posting/use-cases/BuildJobSearchCriteria";
import { SearchJobs } from "../../../../src/application/job-posting/use-cases/SearchJobs";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { DesiredPosition } from "../../../../src/domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../../src/domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { Skills } from "../../../../src/domain/profile/value-objects/Skills";
import { WorkMode } from "../../../../src/domain/profile/value-objects/WorkMode";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";

class FakeBuildJobSearchCriteria extends BuildJobSearchCriteria {
  public receivedProfile: ProfessionalProfile | undefined;

  public override execute(profile: ProfessionalProfile): JobSearchCriteria {
    this.receivedProfile = profile;

    return JobSearchCriteria.create({
      keywords: "full stack developer",
      location: "Helsinki",
    });
  }
}

class FakeJobSearchRepository implements JobSearchRepository {
  public receivedCriteria: JobSearchCriteria | undefined;

  public constructor(
    private readonly results: readonly JobSearchResult[],
  ) {}

  public async search(
    criteria: JobSearchCriteria,
  ): Promise<readonly JobSearchResult[]> {
    this.receivedCriteria = criteria;
    return this.results;
  }
}

describe("SearchJobs", () => {
  it("searches jobs using the professional profile preferences", async () => {
    const profile = ProfessionalProfile.create({
      id: ProfileId.create(),
      userId: UserId.create(),
      desiredPosition: DesiredPosition.create("Full Stack Developer"),
      skills: Skills.create(["TypeScript", "React", "Node.js"]),
      locationPreference: LocationPreference.create("Helsinki"),
      workMode: WorkMode.create("HYBRID"),
      employmentType: EmploymentType.create("FULL_TIME"),
    });

    const firstJob: JobSearchResult = {
      id: "job-1",
      title: "Full Stack Developer",
      companyName: "Acme Oy",
      description: "Build web applications.",
      location: "Helsinki",
      employmentType: "FULL_TIME",
      workMode: "HYBRID",
      status: "OPEN",
      publications: [
        {
          source: "ADZUNA",
          externalId: "123456",
          sourceUrl: "https://www.adzuna.com/details/123456",
          publicationStatus: "OPEN",
          availabilityStatus: "AVAILABLE",
        },
      ],
    };

    const secondJob: JobSearchResult = {
      id: "job-2",
      title: "Backend Developer",
      companyName: "Example Company",
      description: "Build backend services.",
      location: "Espoo",
      employmentType: "CONTRACT",
      workMode: "REMOTE",
      status: "OPEN",
      publications: [
        {
          source: "ADZUNA",
          externalId: "789012",
          sourceUrl: "https://www.adzuna.com/details/789012",
          publicationStatus: "OPEN",
          availabilityStatus: "AVAILABLE",
        },
      ],
    };

    const buildCriteria = new FakeBuildJobSearchCriteria();
    const jobSearchRepository = new FakeJobSearchRepository([
      firstJob,
      secondJob,
    ]);

    const useCase = new SearchJobs(buildCriteria, jobSearchRepository);

    const results = await useCase.execute(profile);

    expect(buildCriteria.receivedProfile).toBe(profile);
    expect(jobSearchRepository.receivedCriteria?.keywords).toBe(
      "full stack developer",
    );
    expect(jobSearchRepository.receivedCriteria?.location).toBe("Helsinki");
    expect(results).toEqual([firstJob, secondJob]);
  });
});
