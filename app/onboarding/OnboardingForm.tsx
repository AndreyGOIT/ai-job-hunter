"use client";

import { useActionState } from "react";

import { createProfessionalProfile, type OnboardingState } from "./actions";

const initialState: OnboardingState = {
  error: null,
};

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(
    createProfessionalProfile,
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
          placeholder="e.g. Full Stack Developer"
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
          placeholder={"TypeScript\nReact\nNode.js\nSQL"}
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
          placeholder="e.g. Porvoo, Helsinki or Finland"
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
          defaultValue="HYBRID"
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
          defaultValue="FULL_TIME"
          className="w-full rounded-md border border-gray-300 p-3"
        >
          <option value="FULL_TIME">Full-time</option>
          <option value="PART_TIME">Part-time</option>
          <option value="CONTRACT">Contract</option>
        </select>
      </div>

      {state.error && (
        <p role="alert" aria-live="polite" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
