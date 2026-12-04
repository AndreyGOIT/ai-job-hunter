import type { UserRepository } from "../../application/user/ports/UserRepository";
import { User } from "../../domain/user/entities/User";
import { UserId } from "../../domain/user/value-objects/UserId";
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";
import { UserMapper } from "./UserMapper";

type PrismaUserModel = Pick<
  PrismaClient["user"],
  "upsert" | "findUnique"
>;

export class PrismaUserRepository implements UserRepository {
  private readonly mapper = new UserMapper();
  private readonly userModel: PrismaUserModel;

  constructor(client?: PrismaClient) {
    this.userModel = (client ?? getPrismaClient()).user;
  }

  public async save(user: User): Promise<void> {
    const data = this.mapper.toPersistence(user);

    await this.userModel.upsert({
      where: { id: data.id },
      create: data,
      update: {
        email: data.email,
        preferredLanguage: data.preferredLanguage,
      },
    });
  }

  public async findById(userId: UserId): Promise<User | null> {
    const record = await this.userModel.findUnique({
      where: { id: userId.value },
    });

    if (!record) {
      return null;
    }

    return this.mapper.toDomain(record);
  }
}
