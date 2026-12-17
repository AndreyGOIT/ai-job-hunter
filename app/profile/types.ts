export type ProfileFormValues = {
  desiredPosition: string;
  skills: readonly string[];
  locationPreference: string;
  workMode: string;
  employmentType: string;
};

export type ProfileFormState = {
  error: string | null;
};
