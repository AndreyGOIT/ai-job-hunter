import { describe, expect, it, vi } from "vitest";

import { User } from "../../../src/domain/user/entities/User";
import { Email } from "../../../src/domain/user/value-objects/Email";
import { Language } from "../../../src/domain/user/value-objects/Language";
import { UserId } from "../../../src/domain/user/value-objects/UserId";
import { PrismaUserProvisioningRepository } from "../../../src/infrastructure/prisma/PrismaUserProvisioningRepository";

describe("PrismaUserProvisioningRepository", () => {
  it("saves the user and external identity in one transaction", async () => {
    const user = User.create({
      id: UserId.from("550e8400-e29b-41d4-a716-446655440000"),
      email: Email.create("andy@example.com"),
      preferredLanguage: Language.create("en"),
    });
    const issuer = "https://accounts.example.com";
    const subject = "clerk-user-123";

    const transaction = {
      user: {
        create: vi.fn().mockResolvedValue({}),
      },
      userIdentity: {
        create: vi.fn().mockResolvedValue({}),
      },
    };

    const $transaction = vi.fn(
      async (callback: (tx: typeof transaction) => Promise<void>) =>
        callback(transaction),
    );

    const repository = new PrismaUserProvisioningRepository({
      $transaction,
    } as never);

    await repository.saveWithExternalIdentity(user, issuer, subject);

    expect($transaction).toHaveBeenCalledOnce();
    expect(transaction.user.create).toHaveBeenCalledWith({
      data: {
        id: user.id.value,
        email: "andy@example.com",
        preferredLanguage: "en",
      },
    });
    expect(transaction.userIdentity.create).toHaveBeenCalledWith({
      data: {
        issuer,
        subject,
        userId: user.id.value,
      },
    });
  });
});
