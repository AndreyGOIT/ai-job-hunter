
import type { ProfessionalProfileRepository } from "../ports/ProfessionalProfileRepository";
import { ProfessionalProfileNotFoundError } from "../errors/ProfessionalProfileNotFoundError";
import { DesiredPosition } from "../../../domain/profile/value-objects/DesiredPosition";
import { EmploymentType } from "../../../domain/profile/value-objects/EmploymentType";
import { LocationPreference } from "../../../domain/profile/value-objects/LocationPreference";
import { Skills } from "../../../domain/profile/value-objects/Skills";
import { WorkMode } from "../../../domain/profile/value-objects/WorkMode";
import type { UserId } from "../../../domain/user/value-objects/UserId";

export type UpdateProfessionalProfileInput = {
  userId: UserId;
  desiredPosition: string;
  skills: string[];
  locationPreference: string;
  workMode: string;
  employmentType: string;
};

export class UpdateProfessionalProfile {
  constructor(
    private readonly repository: ProfessionalProfileRepository,
  ) {}

  public async execute(
    input: UpdateProfessionalProfileInput,
  ) {
    const profile = await this.repository.findByUserId(input.userId);

    if (!profile) {
      throw new ProfessionalProfileNotFoundError(input.userId);
    }

    profile.updateDesiredPosition(
      DesiredPosition.create(input.desiredPosition),
    );
    profile.updateSkills(Skills.create(input.skills));
    profile.updateLocationPreference(
      LocationPreference.create(input.locationPreference),
    );
    profile.updateWorkMode(WorkMode.create(input.workMode));
    profile.updateEmploymentType(
      EmploymentType.create(input.employmentType),
    );

    await this.repository.save(profile);

    return profile;
  }
}
