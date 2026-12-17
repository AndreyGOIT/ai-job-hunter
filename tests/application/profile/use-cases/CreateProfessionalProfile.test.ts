import { describe, expect, it } from "vitest";

import type { ProfessionalProfileRepository } from "../../../../src/application/profile/ports/ProfessionalProfileRepository";
import { CreateProfessionalProfile } from "../../../../src/application/profile/use-cases/CreateProfessionalProfile";
import { ProfessionalProfile } from "../../../../src/domain/profile/entities/ProfessionalProfile";
import { ProfileId } from "../../../../src/domain/profile/value-objects/ProfileId";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";

class FakeProfessionalProfileRepository implements ProfessionalProfileRepository {
  public savedProfile: ProfessionalProfile | undefined;
  public saveError: Error | undefined;

  public async save(profile: ProfessionalProfile): Promise<void> {
    if (this.saveError) {
      throw this.saveError;
    }

    this.savedProfile = profile;
  }

  public async findByUserId(): Promise<ProfessionalProfile | null> {
    return null;
  }
}

describe("CreateProfessionalProfile", () => {
  it("creates and saves a profile from form values", async () => {
    const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");
    const repository = new FakeProfessionalProfileRepository();
    const useCase = new CreateProfessionalProfile(repository);

    const profile = await useCase.execute({
      userId,
      desiredPosition: "  Full Stack Developer  ",
      skills: [" TypeScript ", "React"],
      locationPreference: " Helsinki, Finland ",
      workMode: "HYBRID",
      employmentType: "FULL_TIME",
    });

    expect(profile).toBeInstanceOf(ProfessionalProfile);
    expect(profile.id).toBeInstanceOf(ProfileId);
    expect(profile.userId.equals(userId)).toBe(true);
    expect(profile.desiredPosition.value).toBe("Full Stack Developer");
    expect(profile.skills.value).toEqual(["TypeScript", "React"]);
    expect(profile.locationPreference.value).toBe("Helsinki, Finland");
    expect(profile.workMode.value).toBe("HYBRID");
    expect(profile.employmentType.value).toBe("FULL_TIME");
    expect(repository.savedProfile).toBe(profile);
  });

  it("propagates repository errors", async () => {
    const repository = new FakeProfessionalProfileRepository();
    const useCase = new CreateProfessionalProfile(repository);
    const error = new Error("Database connection failed");

    repository.saveError = error;

    await expect(
      useCase.execute({
        userId: UserId.from("550e8400-e29b-41d4-a716-446655440000"),
        desiredPosition: "Full Stack Developer",
        skills: ["TypeScript", "React"],
        locationPreference: "Helsinki, Finland",
        workMode: "HYBRID",
        employmentType: "FULL_TIME",
      }),
    ).rejects.toThrow("Database connection failed");
  });
});
