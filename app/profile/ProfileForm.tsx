"use client";

import { useActionState } from "react";

import { updateProfessionalProfile } from "./actions";
import type { ProfileFormValues } from "./types";

type ProfileFormProps = {
  initialValues: ProfileFormValues;
};

const initialState = {
  error: null,
};

export function ProfileForm({ initialValues }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfessionalProfile,
    initialState,
  );

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div>
        <label htmlFor="desiredPosition" className="mb-2 block font-medium">
          Desired position
        </label>
        <input
          id="desiredPosition"
          name="desiredPosition"
          type="text"
          required
          defaultValue={initialValues.desiredPosition}
          className="w-full rounded-md border border-gray-300 p-3"
        />
      </div>

      <div>
        <label htmlFor="skills" className="mb-2 block font-medium">
          Skills
        </label>
        <textarea
          id="skills"
          name="skills"
          required
          rows={5}
          defaultValue={initialValues.skills.join("\n")}
          className="w-full rounded-md border border-gray-300 p-3"
        />
        <p className="mt-1 text-sm text-gray-500">Enter one skill per line.</p>
      </div>

      <div>
        <label htmlFor="locationPreference" className="mb-2 block font-medium">
          Preferred location
        </label>
        <input
          id="locationPreference"
          name="locationPreference"
          type="text"
          required
          defaultValue={initialValues.locationPreference}
          className="w-full rounded-md border border-gray-300 p-3"
        />
      </div>

      <div>
        <label htmlFor="workMode" className="mb-2 block font-medium">
          Work mode
        </label>
        <select
          id="workMode"
          name="workMode"
          required
          defaultValue={initialValues.workMode}
          className="w-full rounded-md border border-gray-300 p-3"
        >
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ONSITE">On-site</option>
        </select>
      </div>

      <div>
        <label htmlFor="employmentType" className="mb-2 block font-medium">
          Employment type
        </label>
        <select
          id="employmentType"
          name="employmentType"
          required
          defaultValue={initialValues.employmentType}
          className="w-full rounded-md border border-gray-300 p-3"
        >
          <option value="FULL_TIME">Full-time</option>
          <option value="PART_TIME">Part-time</option>
          <option value="CONTRACT">Contract</option>
        </select>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
