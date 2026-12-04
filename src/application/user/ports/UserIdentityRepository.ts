import type { UserId } from "../../../domain/user/value-objects/UserId";

export interface UserIdentityRepository {
  findUserIdByExternalIdentity(
    issuer: string,
    subject: string,
  ): Promise<UserId | null>;

  linkToUser(
    issuer: string,
    subject: string,
    userId: UserId,
  ): Promise<void>;
}
