import { afterEach, describe, expect, it, vi } from "vitest";

import { User } from "../../../src/domain/user/entities/User";
import { Email } from "../../../src/domain/user/value-objects/Email";
import { Language } from "../../../src/domain/user/value-objects/Language";
import { UserId } from "../../../src/domain/user/value-objects/UserId";
import { PrismaUserRepository } from "../../../src/infrastructure/prisma/PrismaUserRepository";

describe("PrismaUserRepository", () => {
  const userId = UserId.from("550e8400-e29b-41d4-a716-446655440000");
  const user = User.create({
    id: userId,
    email: Email.create("andy@example.com"),
    preferredLanguage: Language.create("en"),
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves a user using its id as the unique key", async () => {
    const upsert = vi.fn().mockResolvedValue({});
    const prisma = { user: { upsert } };
    const repository = new PrismaUserRepository(prisma as never);

    await repository.save(user);

    expect(upsert).toHaveBeenCalledWith({
      where: { id: userId.value },
      create: {
        id: userId.value,
        email: "andy@example.com",
        preferredLanguage: "en",
      },
      update: {
        email: "andy@example.com",
        preferredLanguage: "en",
      },
    });
  });

  it("loads a user by id", async () => {
    const findUnique = vi.fn().mockResolvedValue({
      id: userId.value,
      email: "andy@example.com",
      preferredLanguage: "en",
      createdAt: new Date("2026-01-01T10:00:00.000Z"),
      updatedAt: new Date("2026-01-02T10:00:00.000Z"),
    });
    const prisma = { user: { findUnique } };
    const repository = new PrismaUserRepository(prisma as never);

    const result = await repository.findById(userId);

    expect(findUnique).toHaveBeenCalledWith({
      where: { id: userId.value },
    });
    expect(result).toBeInstanceOf(User);
    expect(result?.id.value).toBe(userId.value);
    expect(result?.email.value).toBe("andy@example.com");
    expect(result?.preferredLanguage.value).toBe("en");
  });

  it("returns null when no user exists for the id", async () => {
    const findUnique = vi.fn().mockResolvedValue(null);
    const prisma = { user: { findUnique } };
    const repository = new PrismaUserRepository(prisma as never);

    const result = await repository.findById(userId);

    expect(result).toBeNull();
  });
});
