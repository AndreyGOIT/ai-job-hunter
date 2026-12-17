
"use server";

import { redirect } from "next/navigation";

import { UpdateProfessionalProfile } from "../../src/application/profile/use-cases/UpdateProfessionalProfile";
import { ProfessionalProfileNotFoundError } from "../../src/application/profile/errors/ProfessionalProfileNotFoundError";
import { PrismaProfessionalProfileRepository } from "../../src/infrastructure/prisma/PrismaProfessionalProfileRepository";
import { getAuthenticatedUser } from "../lib/getAuthenticatedUser";
import type { ProfileFormState } from "./types";

export async function updateProfessionalProfile(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await getAuthenticatedUser();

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

  
  let profileNotFound = false;

  try {
    const profileRepository = new PrismaProfessionalProfileRepository();
    const updateProfessionalProfile = new UpdateProfessionalProfile(
      profileRepository,
    );

    await updateProfessionalProfile.execute({
      userId: user.id,
      desiredPosition,
      skills,
      locationPreference,
      workMode,
      employmentType,
    });
  } catch (error) {
    if (error instanceof ProfessionalProfileNotFoundError) {
      profileNotFound = true;
    } else if (error instanceof Error) {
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

      throw error;
    } else {
      throw error;
    }
  }

  if (profileNotFound) {
    redirect("/onboarding");
  }

  redirect("/dashboard");

}
