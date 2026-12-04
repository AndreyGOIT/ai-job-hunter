import { describe, expect, it } from "vitest";

import type { ProfessionalProfileRepository } from "../../../../src/application/profile/ports/ProfessionalProfileRepository";
import { SaveProfessionalProfile } from "../../../../src/application/profile/use-cases/SaveProfessionalProfile";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { DesiredPosition } from "../../../../src/domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../../src/domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { Skills } from "../../../../src/domain/profile/value-objects/Skills";
import { WorkMode } from "../../../../src/domain/profile/value-objects/WorkMode";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";

class FakeProfessionalProfileRepository
  implements ProfessionalProfileRepository
{
  public receivedProfile: ProfessionalProfile | undefined;

  public async save(profile: ProfessionalProfile): Promise<void> {
    this.receivedProfile = profile;
  }

  public async findByUserId(): Promise<ProfessionalProfile | null> {
    return null;
  }
}

describe("SaveProfessionalProfile", () => {
  it("saves the provided profile through the repository", async () => {
    const profile = ProfessionalProfile.create({
      id: ProfileId.create(),
      userId: UserId.create(),
      desiredPosition: DesiredPosition.create("Full Stack Developer"),
      skills: Skills.create(["TypeScript", "React"]),
      locationPreference: LocationPreference.create("Helsinki"),
      workMode: WorkMode.create("HYBRID"),
      employmentType: EmploymentType.create("FULL_TIME"),
    });
    const repository = new FakeProfessionalProfileRepository();
    const useCase = new SaveProfessionalProfile(repository);

    await useCase.execute(profile);

    expect(repository.receivedProfile).toBe(profile);
  });
});