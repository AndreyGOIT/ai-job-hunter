import { auth, currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";

import { ResolveAuthenticatedUser } from "../../src/application/user/use-cases/ResolveAuthenticatedUser";
import { PrismaUserIdentityRepository } from "../../src/infrastructure/prisma/PrismaUserIdentityRepository";
import { PrismaUserProvisioningRepository } from "../../src/infrastructure/prisma/PrismaUserProvisioningRepository";
import { PrismaUserRepository } from "../../src/infrastructure/prisma/PrismaUserRepository";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Загрузка…</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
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

  const user = await resolveAuthenticatedUser.execute({
    issuer,
    subject,
    email,
    preferredLanguage: "en",
  });

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">AI Job Hunter</h1>
      <p className="mt-4">Signed in as {user.email.value}</p>
      <p className="mt-2">Application User ID: {user.id.value}</p>
    </main>
  );
}
