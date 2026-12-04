import { describe, expect, it } from "vitest";

import { UserMapper } from "../../../src/infrastructure/prisma/UserMapper";
import { User } from "../../../src/domain/user/entities/User";
import { Email } from "../../../src/domain/user/value-objects/Email";
import { Language } from "../../../src/domain/user/value-objects/Language";
import { UserId } from "../../../src/domain/user/value-objects/UserId";

describe("UserMapper", () => {
  const mapper = new UserMapper();

  const record = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    email: "andy@example.com",
    preferredLanguage: "en",
    createdAt: new Date("2026-01-01T10:00:00.000Z"),
    updatedAt: new Date("2026-01-02T10:00:00.000Z"),
  };

  it("maps a Prisma record into a User", () => {
    const user = mapper.toDomain(record);

    expect(user).toBeInstanceOf(User);
    expect(user.id.value).toBe(record.id);
    expect(user.email.value).toBe(record.email);
    expect(user.preferredLanguage.value).toBe(record.preferredLanguage);
  });

  it("maps a User into persistence data", () => {
    const user = User.create({
      id: UserId.from(record.id),
      email: Email.create(record.email),
      preferredLanguage: Language.create(record.preferredLanguage),
    });

    expect(mapper.toPersistence(user)).toEqual({
      id: record.id,
      email: record.email,
      preferredLanguage: record.preferredLanguage,
    });
  });
});
