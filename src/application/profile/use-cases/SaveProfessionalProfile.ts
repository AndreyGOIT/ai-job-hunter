import type { ProfessionalProfileRepository } from "../ports/ProfessionalProfileRepository";
import { ProfessionalProfile } from "../../../domain/profile/entities/ProfessionalProfile";

export class SaveProfessionalProfile {
  public constructor(
    private readonly repository: ProfessionalProfileRepository,
  ) {}

  public execute(profile: ProfessionalProfile): Promise<void> {
    return this.repository.save(profile);
  }
}