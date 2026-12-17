
"use server";

import { redirect } from "next/navigation";

import { CreateProfessionalProfile } from "../../src/application/profile/use-cases/CreateProfessionalProfile";
import { GetProfessionalProfile } from "../../src/application/profile/use-cases/GetProfessionalProfile";
import { PrismaProfessionalProfileRepository } from "../../src/infrastructure/prisma/PrismaProfessionalProfileRepository";
import { getAuthenticatedUser } from "../lib/getAuthenticatedUser";

export type OnboardingState = {
  error: string | null;
};

export async function createProfessionalProfile(
  _previousState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const user = await getAuthenticatedUser();

  const profileRepository = new PrismaProfessionalProfileRepository();

  const getProfessionalProfile = new GetProfessionalProfile(
    profileRepository,
  );

  const existingProfile = await getProfessionalProfile.execute(user.id);

  if (existingProfile) {
    redirect("/dashboard");
  }

  const desiredPosition = formData.get("desiredPosition");
  const skillsText = formData.get("skills");
  const locationPreference = formData.get("locationPreference");
  const workMode = formData.get("workMode");
  const employmentType = formData.get("employmentType");

  if (
    typeof desiredPosition !== "string" ||
    typeof skillsText !== "string" ||
    typeof locationPreference !== "string" ||
    typeof workMode !== "string" ||
    typeof employmentType !== "string"
  ) {
    return { error: "Please complete all fields." };
  }

  const skills = skillsText
    .split("\n")
    .map((skill) => skill.trim())
    .filter((skill) => skill.length > 0);

  try {
    const createProfessionalProfile = new CreateProfessionalProfile(
      profileRepository,
    );

    await createProfessionalProfile.execute({
      userId: user.id,
      desiredPosition,
      skills,
      locationPreference,
      workMode,
      employmentType,
    });
  } catch (error) {
    if (error instanceof Error) {
      const validationMessages = [
        "Desired position cannot be empty",
        "Skills cannot be empty",
        "Location preference cannot be empty",
      ];

      if (validationMessages.includes(error.message)) {
        return { error: error.message };
      }

      if (
        error.message.startsWith("Unsupported work mode:") ||
        error.message.startsWith("Unsupported employment type:")
      ) {
        return { error: "Please select valid work and employment types." };
      }

      if (error.message === "Skills cannot contain empty values") {
        return { error: "Please enter valid skills." };
      }
    }

    throw error;
  }

  redirect("/dashboard");
}
