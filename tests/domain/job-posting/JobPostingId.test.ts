
import { describe, expect, it } from "vitest";

import { JobPostingId } from "../../../src/domain/job-posting/value-objects/JobPostingId";

describe("JobPostingId Value Object", () => {
  it("creates a JobPostingId", () => {
    const id = JobPostingId.create();

    expect(id).toBeInstanceOf(JobPostingId);
  });

  it("generates unique UUID v4 values", () => {
    const first = JobPostingId.create();
    const second = JobPostingId.create();

    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(first.value).toMatch(uuidV4Regex);
    expect(second.value).toMatch(uuidV4Regex);
    expect(first.equals(second)).toBe(false);
  });

  it("restores an id from an existing UUID value", () => {
    const value = "550e8400-e29b-41d4-a716-446655440000";
    const id = JobPostingId.from(value);

    expect(id.value).toBe(value);
  });

  it("trims whitespace when restoring an id", () => {
    const value = "550e8400-e29b-41d4-a716-446655440000";
    const id = JobPostingId.from(` ${value} `);

    expect(id.value).toBe(value);
  });

  it("rejects an empty value", () => {
    expect(() => JobPostingId.from("")).toThrow();
  });

  it("rejects an invalid UUID value", () => {
    expect(() => JobPostingId.from("job-posting-123")).toThrow();
  });

  it("considers ids with the same value equal", () => {
    const value = "550e8400-e29b-41d4-a716-446655440000";

    const first = JobPostingId.from(value);
    const second = JobPostingId.from(value);

    expect(first.equals(second)).toBe(true);
  });

  it("considers ids with different values different", () => {
    const first = JobPostingId.from(
      "550e8400-e29b-41d4-a716-446655440000",
    );
    const second = JobPostingId.from(
      "550e8400-e29b-41d4-a716-446655440001",
    );

    expect(first.equals(second)).toBe(false);
  });
});
