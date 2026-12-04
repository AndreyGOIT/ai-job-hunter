import type { UserIdentityRepository } from "../../application/user/ports/UserIdentityRepository";
import { UserId } from "../../domain/user/value-objects/UserId";
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";

type PrismaUserIdentityModel = Pick<
  PrismaClient["userIdentity"],
  "findUnique" | "create"
>;

export class PrismaUserIdentityRepository
  implements UserIdentityRepository
{
  private readonly identityModel: PrismaUserIdentityModel;

  constructor(client?: PrismaClient) {
    this.identityModel = (client ?? getPrismaClient()).userIdentity;
  }

  public async findUserIdByExternalIdentity(
    issuer: string,
    subject: string,
  ): Promise<UserId | null> {
    const record = await this.identityModel.findUnique({
      where: { issuer_subject: { issuer, subject } },
    });

    if (!record) {
      return null;
    }

    return UserId.from(record.userId);
  }

  public async linkToUser(
    issuer: string,
    subject: string,
    userId: UserId,
  ): Promise<void> {
    await this.identityModel.create({
      data: { issuer, subject, userId: userId.value },
    });
  }
}
