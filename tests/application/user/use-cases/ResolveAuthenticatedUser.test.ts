import { describe, expect, it, vi } from "vitest";

import type { UserIdentityRepository } from "../../../../src/application/user/ports/UserIdentityRepository";
import type { UserProvisioningRepository } from "../../../../src/application/user/ports/UserProvisioningRepository";
import type { UserRepository } from "../../../../src/application/user/ports/UserRepository";
import { ResolveAuthenticatedUser } from "../../../../src/application/user/use-cases/ResolveAuthenticatedUser";
import { User } from "../../../../src/domain/user/entities/User";
import { Email } from "../../../../src/domain/user/value-objects/Email";
import { Language } from "../../../../src/domain/user/value-objects/Language";
import { UserId } from "../../../../src/domain/user/value-objects/UserId";

const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");
const existingUser = User.create({
  id: userId,
  email: Email.create("andy@example.com"),
  preferredLanguage: Language.create("en"),
});

function createRepositories(
  linkedUserId: UserId | null,
  foundUser: User | null,
) {
  const findUserIdByExternalIdentity = vi.fn().mockResolvedValue(linkedUserId);
  const linkToUser = vi.fn().mockResolvedValue(undefined);
  const identityRepository: UserIdentityRepository = {
    findUserIdByExternalIdentity,
    linkToUser,
  };

  const save = vi.fn().mockResolvedValue(undefined);
  const findById = vi.fn().mockResolvedValue(foundUser);
  const userRepository: UserRepository = {
    save,
    findById,
  };

  const saveWithExternalIdentity = vi.fn().mockResolvedValue(undefined);
  const provisioningRepository: UserProvisioningRepository = {
    saveWithExternalIdentity,
  };

  return {
    identityRepository,
    userRepository,
    provisioningRepository,
    findUserIdByExternalIdentity,
    findById,
    save,
    linkToUser,
    saveWithExternalIdentity,
  };
}

describe("ResolveAuthenticatedUser", () => {
  const issuer = "https://accounts.example.com";

  it("returns the existing user for a linked external identity", async () => {
    const subject = "clerk-user-123";
    const repositories = createRepositories(userId, existingUser);
    const useCase = new ResolveAuthenticatedUser(
      repositories.identityRepository,
      repositories.userRepository,
      repositories.provisioningRepository,
    );

    const result = await useCase.execute({
      issuer,
      subject,
      email: "andy@example.com",
      preferredLanguage: "en",
    });

    expect(
      repositories.findUserIdByExternalIdentity,
    ).toHaveBeenCalledWith(issuer, subject);
    expect(repositories.findById).toHaveBeenCalledWith(userId);
    expect(result).toBe(existingUser);
    expect(repositories.saveWithExternalIdentity).not.toHaveBeenCalled();
    expect(repositories.save).not.toHaveBeenCalled();
    expect(repositories.linkToUser).not.toHaveBeenCalled();
  });

  it("creates and links a user for a new external identity", async () => {
    const subject = "new-clerk-user-456";
    const repositories = createRepositories(null, null);
    const useCase = new ResolveAuthenticatedUser(
      repositories.identityRepository,
      repositories.userRepository,
      repositories.provisioningRepository,
    );

    const result = await useCase.execute({
      issuer,
      subject,
      email: " New.User@Example.com ",
      preferredLanguage: "EN",
    });

    expect(result).toBeInstanceOf(User);
    expect(result.email.value).toBe("new.user@example.com");
    expect(result.preferredLanguage.value).toBe("en");
    expect(repositories.saveWithExternalIdentity).toHaveBeenCalledWith(
      result,
      issuer,
      subject,
    );
    expect(repositories.save).not.toHaveBeenCalled();
    expect(repositories.linkToUser).not.toHaveBeenCalled();
    expect(repositories.findById).not.toHaveBeenCalled();
  });

  it("throws when the identity is linked to a missing user", async () => {
    const subject = "clerk-user-123";
    const repositories = createRepositories(userId, null);
    const useCase = new ResolveAuthenticatedUser(
      repositories.identityRepository,
      repositories.userRepository,
      repositories.provisioningRepository,
    );

    await expect(
      useCase.execute({
        issuer,
        subject,
        email: "andy@example.com",
        preferredLanguage: "en",
      }),
    ).rejects.toThrow("User linked to external identity was not found.");

    expect(repositories.saveWithExternalIdentity).not.toHaveBeenCalled();
  });
});
