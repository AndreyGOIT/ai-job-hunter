import { User } from "../../domain/user/entities/User";
import { Email } from "../../domain/user/value-objects/Email";
import { Language } from "../../domain/user/value-objects/Language";
import { UserId } from "../../domain/user/value-objects/UserId";
import type { UserModel } from "../../generated/prisma/models/User";

export type UserPersistenceData = Pick<
  UserModel,
  "id" | "email" | "preferredLanguage"
>;

export class UserMapper {
  public toDomain(record: UserPersistenceData): User {
    return User.create({
      id: UserId.from(record.id),
      email: Email.create(record.email),
      preferredLanguage: Language.create(record.preferredLanguage),
    });
  }

  public toPersistence(user: User): UserPersistenceData {
    return {
      id: user.id.value,
      email: user.email.value,
      preferredLanguage: user.preferredLanguage.value,
    };
  }
}
