import { describe, expect, it } from "vitest";

import { ProfessionalProfileRepository } from "../../../../src/application/profile/ports/ProfessionalProfileRepository";
import { GetProfessionalProfile } from "../../../../src/application/profile/use-cases/GetProfessionalProfile";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";
import { DesiredPosition } from "../../../../src/domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../../src/domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { Skills } from "../../../../src/domain/profile/value-objects/Skills";
import { WorkMode } from "../../../../src/domain/profile/value-objects/WorkMode";

class FakeProfessionalProfileRepository implements ProfessionalProfileRepository {
  public receivedUserId: UserId | undefined;

  public constructor(private readonly profile: ProfessionalProfile | null) {}

  public async save(): Promise<void> {}

  public async findByUserId(
    userId: UserId,
  ): Promise<ProfessionalProfile | null> {
    this.receivedUserId = userId;
    return this.profile;
  }
}

describe("GetProfessionalProfile", () => {
  it("returns null when no profile exists for the user", async () => {
    const userId = UserId.create();
    const repository = new FakeProfessionalProfileRepository(null);
    const useCase = new GetProfessionalProfile(repository);

    const result = await useCase.execute(userId);

    expect(result).toBeNull();
    expect(repository.receivedUserId).toBe(userId);
  });

  it("returns the profile found for the user", async () => {
    const userId = UserId.create();
    const profile = ProfessionalProfile.create({
      id: ProfileId.create(),
      userId,
      desiredPosition: DesiredPosition.create("Full Stack Developer"),
      skills: Skills.create(["TypeScript", "React"]),
      locationPreference: LocationPreference.create("Helsinki"),
      workMode: WorkMode.create("HYBRID"),
      employmentType: EmploymentType.create("FULL_TIME"),
    });
    const repository = new FakeProfessionalProfileRepository(profile);
    const useCase = new GetProfessionalProfile(repository);

    const result = await useCase.execute(userId);

    expect(result).toBe(profile);
    expect(repository.receivedUserId).toBe(userId);
  });
});
