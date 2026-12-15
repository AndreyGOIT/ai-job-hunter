import type { UserIdentityRepository } from "../ports/UserIdentityRepository";
import type { UserProvisioningRepository } from "../ports/UserProvisioningRepository";
import type { UserRepository } from "../ports/UserRepository";
import { User } from "../../../domain/user/entities/User";
import { Email } from "../../../domain/user/value-objects/Email";
import { Language } from "../../../domain/user/value-objects/Language";
import { UserId } from "../../../domain/user/value-objects/UserId";

export type ResolveAuthenticatedUserInput = {
  issuer: string;
  subject: string;
  email: string;
  preferredLanguage: string;
};

export class ResolveAuthenticatedUser {
  public constructor(
    private readonly identityRepository: UserIdentityRepository,
    private readonly userRepository: UserRepository,
    private readonly provisioningRepository: UserProvisioningRepository,
  ) {}

  public async execute(
    input: ResolveAuthenticatedUserInput,
  ): Promise<User> {
    const userId =
      await this.identityRepository.findUserIdByExternalIdentity(
        input.issuer,
        input.subject,
      );

    if (userId) {
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new Error("User linked to external identity was not found.");
      }

      return user;
    }

    const user = User.create({
      id: UserId.create(),
      email: Email.create(input.email),
      preferredLanguage: Language.create(input.preferredLanguage),
    });

    await this.provisioningRepository.saveWithExternalIdentity(
      user,
      input.issuer,
      input.subject,
    );

    return user;
  }
}
