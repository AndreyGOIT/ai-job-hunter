import { redirect } from "next/navigation";

import { GetProfessionalProfile } from "../../src/application/profile/use-cases/GetProfessionalProfile";
import { PrismaProfessionalProfileRepository } from "../../src/infrastructure/prisma/PrismaProfessionalProfileRepository";
import { getAuthenticatedUser } from "../lib/getAuthenticatedUser";
import type { ProfileFormValues } from "./types";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();

  const getProfessionalProfile = new GetProfessionalProfile(
    new PrismaProfessionalProfileRepository(),
  );

  const profile = await getProfessionalProfile.execute(user.id);

  if (!profile) {
    redirect("/onboarding");
  }

  const initialValues: ProfileFormValues = {
    desiredPosition: profile.desiredPosition.value,
    skills: profile.skills.value,
    locationPreference: profile.locationPreference.value,
    workMode: profile.workMode.value,
    employmentType: profile.employmentType.value,
  };

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">Professional profile</h1>
      <p className="mt-2 text-gray-600">
        Manage your professional preferences.
      </p>
      <ProfileForm initialValues={initialValues} />
    </main>
  );
}
