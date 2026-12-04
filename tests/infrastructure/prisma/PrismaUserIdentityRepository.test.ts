import { describe, expect, it, vi } from "vitest";

import { UserId } from "../../../src/domain/user/value-objects/UserId";
import { PrismaUserIdentityRepository } from "../../../src/infrastructure/prisma/PrismaUserIdentityRepository";

describe("PrismaUserIdentityRepository", () => {
  const issuer = "https://accounts.example.com";
  const subject = "provider-subject-123";
  const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");

  it("finds the user id for an external identity", async () => {
    const findUnique = vi.fn().mockResolvedValue({
      issuer,
      subject,
      userId: userId.value,
    });
    const prisma = { userIdentity: { findUnique } };
    const repository = new PrismaUserIdentityRepository(prisma as never);

    const result = await repository.findUserIdByExternalIdentity(
      issuer,
      subject,
    );

    expect(findUnique).toHaveBeenCalledWith({
      where: { issuer_subject: { issuer, subject } },
    });
    expect(result?.equals(userId)).toBe(true);
  });

  it("returns null when the external identity is not linked", async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const prisma = { userIdentity: { findUnique } };
    const repository = new PrismaUserIdentityRepository(prisma as never);

    const result = await repository.findUserIdByExternalIdentity(
      issuer,
      subject,
    );

    expect(result).toBeNull();
  });

  it("creates a link to a user", async () => {
    const create = vi.fn().mockResolvedValue({});
    const prisma = { userIdentity: { create } };
    const repository = new PrismaUserIdentityRepository(prisma as never);

    await repository.linkToUser(issuer, subject, userId);

    expect(create).toHaveBeenCalledWith({
      data: { issuer, subject, userId: userId.value },
    });
  });
});
