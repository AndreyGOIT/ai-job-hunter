
import type { UserId } from "../../../domain/user/value-objects/UserId";

export class ProfessionalProfileNotFoundError extends Error {
  constructor(userId: UserId) {
    super(`Professional profile not found for user: ${userId.value}`);
    this.name = "ProfessionalProfileNotFoundError";
  }
}
