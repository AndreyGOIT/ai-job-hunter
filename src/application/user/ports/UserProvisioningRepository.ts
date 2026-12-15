import type { User } from "../../../domain/user/entities/User";

export interface UserProvisioningRepository {
  saveWithExternalIdentity(
    user: User,
    issuer: string,
    subject: string,
  ): Promise<void>;
}
