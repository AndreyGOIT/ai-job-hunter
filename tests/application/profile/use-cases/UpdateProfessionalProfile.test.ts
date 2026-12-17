
import { describe, expect, it } from "vitest";

import type { ProfessionalProfileRepository } from "../../../../src/application/profile/ports/ProfessionalProfileRepository";
import { UpdateProfessionalProfile } from "../../../../src/application/profile/use-cases/UpdateProfessionalProfile";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { DesiredPosition } from "../../../../src/domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../../src/domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../../src/domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { Skills } from "../../../../src/domain/profile/value-objects/Skills";
import { WorkMode } from "../../../../src/domain/profile/value-objects/WorkMode";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";

class FakeProfessionalProfileRepository implements ProfessionalProfileRepository {
  public existingProfile: ProfessionalProfile | null = null;
  public savedProfile: ProfessionalProfile | undefined;
  public saveError: Error | undefined;

  public async save(profile: ProfessionalProfile): Promise<void> {
    if (this.saveError) {
      throw this.saveError;
    }

    this.savedProfile = profile;
  }

  public async findByUserId(): Promise<ProfessionalProfile | null> {
    return this.existingProfile;
  }
}

describe("UpdateProfessionalProfile", () => {
  it("updates and saves an existing profile", async () => {
    const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");
    const profileId = ProfileId.create();

    const existingProfile = ProfessionalProfile.create({
      id: profileId,
      userId,
      desiredPosition: DesiredPosition.create("Frontend Developer"),
      skills: Skills.create(["JavaScript", "React"]),
      locationPreference: LocationPreference.create("Porvoo"),
      workMode: WorkMode.create("REMOTE"),
      employmentType: EmploymentType.create("PART_TIME"),
    });

    const repository = new FakeProfessionalProfileRepository();
    repository.existingProfile = existingProfile;

    const useCase = new UpdateProfessionalProfile(repository);

    const updatedProfile = await useCase.execute({
      userId,
      desiredPosition: "  Full Stack Developer  ",
      skills: [" TypeScript ", "React"],
      locationPreference: " Helsinki, Finland ",
      workMode: "HYBRID",
      employmentType: "FULL_TIME",
    });

    expect(updatedProfile).toBe(existingProfile);
    expect(updatedProfile.id.equals(profileId)).toBe(true);
    expect(updatedProfile.userId.equals(userId)).toBe(true);
    expect(updatedProfile.desiredPosition.value).toBe("Full Stack Developer");
    expect(updatedProfile.skills.value).toEqual(["TypeScript", "React"]);
    expect(updatedProfile.locationPreference.value).toBe("Helsinki, Finland");
    expect(updatedProfile.workMode.value).toBe("HYBRID");
    expect(updatedProfile.employmentType.value).toBe("FULL_TIME");
    expect(repository.savedProfile).toBe(existingProfile);
  });
  
  it("throws an error when the profile does not exist", async () => {
    const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");
    const repository = new FakeProfessionalProfileRepository();
    const useCase = new UpdateProfessionalProfile(repository);

    await expect(
      useCase.execute({
        userId,
        desiredPosition: "Full Stack Developer",
        skills: ["TypeScript", "React"],
        locationPreference: "Helsinki, Finland",
        workMode: "HYBRID",
        employmentType: "FULL_TIME",
      }),
    ).rejects.toThrow("Professional profile not found");
  });

  it("propagates repository save errors", async () => {
    const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");

    const existingProfile = ProfessionalProfile.create({
      id: ProfileId.create(),
      userId,
      desiredPosition: DesiredPosition.create("Frontend Developer"),
      skills: Skills.create(["JavaScript", "React"]),
      locationPreference: LocationPreference.create("Porvoo"),
      workMode: WorkMode.create("REMOTE"),
      employmentType: EmploymentType.create("PART_TIME"),
    });

    const repository = new FakeProfessionalProfileRepository();
    repository.existingProfile = existingProfile;

    const error = new Error("Database connection failed");
    repository.saveError = error;

    const useCase = new UpdateProfessionalProfile(repository);

    await expect(
      useCase.execute({
        userId,
        desiredPosition: "Full Stack Developer",
        skills: ["TypeScript", "React"],
        locationPreference: "Helsinki, Finland",
        workMode: "HYBRID",
        employmentType: "FULL_TIME",
      }),
    ).rejects.toThrow("Database connection failed");
  });
});
