
import "server-only";

import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";

import { ResolveAuthenticatedUser } from "../../src/application/user/use-cases/ResolveAuthenticatedUser";
import { PrismaUserIdentityRepository } from "../../src/infrastructure/prisma/PrismaUserIdentityRepository";
import { PrismaUserProvisioningRepository } from "../../src/infrastructure/prisma/PrismaUserProvisioningRepository";
import { PrismaUserRepository } from "../../src/infrastructure/prisma/PrismaUserRepository";

export const getAuthenticatedUser = cache(async () => {
  const clerkAuth = await auth.protect();

  const issuer = clerkAuth.sessionClaims?.iss;
  const subject = clerkAuth.userId;

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;

  if (!issuer || !subject || !email) {
    throw new Error("Clerk session is missing required user details.");
  }

  const resolveAuthenticatedUser = new ResolveAuthenticatedUser(
    new PrismaUserIdentityRepository(),
    new PrismaUserRepository(),
    new PrismaUserProvisioningRepository(),
  );

  return resolveAuthenticatedUser.execute({
    issuer,
    subject,
    email,
    preferredLanguage: "en",
  });
});
