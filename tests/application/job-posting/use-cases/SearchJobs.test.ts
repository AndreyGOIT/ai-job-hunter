import { describe, expect, it } from "vitest";

import { BuildJobSearchCriteria } from "../../../../src/application/job-posting/use-cases/BuildJobSearchCriteria";
import { JobPostingRepository } from "../../../../src/application/job-posting/ports/JobPostingRepository";
import { SearchJobs } from "../../../../src/application/job-posting/use-cases/SearchJobs";
import { JobSearchCriteria } from "../../../../src/application/job-posting/queries/JobSearchCriteria";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { DesiredPosition } from "../../../../src/domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../../src/domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";
import { Skills } from "../../../../src/domain/profile/value-objects/Skills";
import { WorkMode } from "../../../../src/domain/profile/value-objects/WorkMode";
import { JobPosting } from "../../../../src/domain/job-posting/entities/JobPosting";
import { CompanyName } from "../../../../src/domain/job-posting/value-objects/CompanyName";
import { JobDescription } from "../../../../src/domain/job-posting/value-objects/JobDescription";
import { JobLocation } from "../../../../src/domain/job-posting/value-objects/JobLocation";
import { JobPostingId } from "../../../../src/domain/job-posting/value-objects/JobPostingId";
import { JobPostingStatus } from "../../../../src/domain/job-posting/value-objects/JobPostingStatus";
import { JobTitle } from "../../../../src/domain/job-posting/value-objects/JobTitle";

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

class FakeJobPostingRepository implements JobPostingRepository {
  public receivedCriteria: JobSearchCriteria | undefined;

  public constructor(private readonly jobPostings: readonly JobPosting[]) {}

  public async search(
    criteria: JobSearchCriteria,
  ): Promise<readonly JobPosting[]> {
    this.receivedCriteria = criteria;
    return this.jobPostings;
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

    const firstJobPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Full Stack Developer"),
      companyName: CompanyName.create("Acme Oy"),
      description: JobDescription.create("Build web applications."),
      status: JobPostingStatus.create("OPEN"),
      location: JobLocation.create("Helsinki"),
      workMode: WorkMode.create("HYBRID"),
      employmentType: EmploymentType.create("FULL_TIME"),
    });

    const secondJobPosting = JobPosting.create({
      id: JobPostingId.create(),
      title: JobTitle.create("Backend Developer"),
      companyName: CompanyName.create("Example Company"),
      description: JobDescription.create("Build backend services."),
      status: JobPostingStatus.create("OPEN"),
      location: JobLocation.create("Espoo"),
      workMode: WorkMode.create("REMOTE"),
      employmentType: EmploymentType.create("CONTRACT"),
    });

    const buildCriteria = new FakeBuildJobSearchCriteria();
    const jobPostingRepository = new FakeJobPostingRepository([
      firstJobPosting,
      secondJobPosting,
    ]);

    const useCase = new SearchJobs(buildCriteria, jobPostingRepository);

    const jobPostings = await useCase.execute(profile);

    expect(buildCriteria.receivedProfile).toBe(profile);
    expect(jobPostingRepository.receivedCriteria?.keywords).toBe(
      "full stack developer",
    );
    expect(jobPostingRepository.receivedCriteria?.location).toBe("Helsinki");
    expect(jobPostings).toEqual([firstJobPosting, secondJobPosting]);
  });
});
