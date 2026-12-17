import { redirect } from "next/navigation";

import { GetProfessionalProfile } from "../../src/application/profile/use-cases/GetProfessionalProfile";
import { PrismaProfessionalProfileRepository } from "../../src/infrastructure/prisma/PrismaProfessionalProfileRepository";
import { getAuthenticatedUser } from "../lib/getAuthenticatedUser";
import { OnboardingForm } from "./OnboardingForm";

export default async function OnboardingPage() {
  const user = await getAuthenticatedUser();

  const getProfessionalProfile = new GetProfessionalProfile(
    new PrismaProfessionalProfileRepository(),
  );

  const profile = await getProfessionalProfile.execute(user.id);

  if (profile) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Professional profile</h1>
      <p className="mt-2 text-gray-600">
        Tell us about your professional preferences to find relevant jobs.
      </p>

      <OnboardingForm />
    </main>
  );
}
