
import type { ProfessionalProfileRepository } from "../ports/ProfessionalProfileRepository";

import { ProfessionalProfile } from "../../../domain/profile/entities/ProfessionalProfile";
import { DesiredPosition } from "../../../domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../domain/profile/value-objects/LocationPreference";
import { ProfileId } from "../../../domain/profile/value-objects/ProfileId";
import { Skills } from "../../../domain/profile/value-objects/Skills";
import { WorkMode } from "../../../domain/profile/value-objects/WorkMode";
import { UserId } from "../../../domain/user/value-objects/UserId";

export type CreateProfessionalProfileInput = {
  userId: UserId;
  desiredPosition: string;
  skills: string[];
  locationPreference: string;
  workMode: string;
  employmentType: string;
};

export class CreateProfessionalProfile {
  public constructor(
    private readonly repository: ProfessionalProfileRepository,
  ) {}

  public async execute(
    input: CreateProfessionalProfileInput,
  ): Promise<ProfessionalProfile> {
    const profile = ProfessionalProfile.create({
      id: ProfileId.create(),
      userId: input.userId,
      desiredPosition: DesiredPosition.create(input.desiredPosition),
      skills: Skills.create(input.skills),
      locationPreference: LocationPreference.create(
        input.locationPreference,
      ),
      workMode: WorkMode.create(input.workMode),
      employmentType: EmploymentType.create(input.employmentType),
    });

    await this.repository.save(profile);

    return profile;
  }
}
