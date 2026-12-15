import type { UserProvisioningRepository } from "../../application/user/ports/UserProvisioningRepository";
import { User } from "../../domain/user/entities/User";
import type { PrismaClient } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";
import { UserMapper } from "./UserMapper";

export class PrismaUserProvisioningRepository
  implements UserProvisioningRepository
{
  private readonly client: PrismaClient;
  private readonly mapper = new UserMapper();

  public constructor(client?: PrismaClient) {
    this.client = client ?? getPrismaClient();
  }

  public async saveWithExternalIdentity(
    user: User,
    issuer: string,
    subject: string,
  ): Promise<void> {
    const data = this.mapper.toPersistence(user);

    await this.client.$transaction(async (transaction) => {
      await transaction.user.create({ data });

      await transaction.userIdentity.create({
        data: {
          issuer,
          subject,
          userId: user.id.value,
        },
      });
    });
  }
}
