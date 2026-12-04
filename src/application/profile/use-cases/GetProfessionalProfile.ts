import type { ProfessionalProfileRepository } from "../ports/ProfessionalProfileRepository";
import { ProfessionalProfile } from "../../../domain/profile/entities/ProfessionalProfile";
import { UserId } from "../../../domain/user/value-objects/UserId";

export class GetProfessionalProfile {
  public constructor(
    private readonly repository: ProfessionalProfileRepository,
  ) {}

  public execute(
    userId: UserId,
  ): Promise<ProfessionalProfile | null> {
    return this.repository.findByUserId(userId);
  }
}