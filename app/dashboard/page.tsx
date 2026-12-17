import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getAuthenticatedUser } from "../lib/getAuthenticatedUser";
import { GetProfessionalProfile } from "../../src/application/profile/use-cases/GetProfessionalProfile";
import { PrismaProfessionalProfileRepository } from "../../src/infrastructure/prisma/PrismaProfessionalProfileRepository";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Загрузка…</p>}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getAuthenticatedUser();

  const getProfessionalProfile = new GetProfessionalProfile(
    new PrismaProfessionalProfileRepository(),
  );

  const profile = await getProfessionalProfile.execute(user.id);

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">AI Job Hunter</h1>
      <p className="mt-4">Signed in as {user.email.value}</p>
      <p className="mt-2">Application User ID: {user.id.value}</p>
      <p className="mt-2">Desired position: {profile.desiredPosition.value}</p>
      <div className="mt-6">
        <Link
          href="/profile"
          className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Manage professional profile
        </Link>
      </div>
    </main>
  );
}
