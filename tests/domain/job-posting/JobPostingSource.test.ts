
import { describe, expect, it } from "vitest";

import { JobPostingSource } from "../../../src/domain/job-posting/value-objects/JobPostingSource";

describe("JobPostingSource Value Object", () => {
  it("creates a job posting source from a source identifier", () => {
    const source = JobPostingSource.create("ADZUNA");

    expect(source).toBeInstanceOf(JobPostingSource);
  });

  it("returns its source identifier", () => {
    const source = JobPostingSource.create("ADZUNA");

    expect(source.value).toBe("ADZUNA");
  });

  it("trims surrounding whitespace", () => {
    const source = JobPostingSource.create("  ADZUNA  ");

    expect(source.value).toBe("ADZUNA");
  });

  it("accepts different source identifiers", () => {
    const adzuna = JobPostingSource.create("ADZUNA");
    const linkedin = JobPostingSource.create("LINKEDIN");
    const duunitori = JobPostingSource.create("DUUNITORI");

    expect(adzuna.value).toBe("ADZUNA");
    expect(linkedin.value).toBe("LINKEDIN");
    expect(duunitori.value).toBe("DUUNITORI");
  });

  it("accepts an identifier from an unknown future source", () => {
    const source = JobPostingSource.create("NEW_JOB_BOARD");

    expect(source.value).toBe("NEW_JOB_BOARD");
  });

  it("rejects an empty source identifier", () => {
    expect(() => JobPostingSource.create("")).toThrow();
  });

  it("rejects a whitespace-only source identifier", () => {
    expect(() => JobPostingSource.create("   ")).toThrow();
  });

  it("considers sources with the same identifier equal", () => {
    const first = JobPostingSource.create("ADZUNA");
    const second = JobPostingSource.create("ADZUNA");

    expect(first.equals(second)).toBe(true);
  });

  it("considers sources with different identifiers different", () => {
    const first = JobPostingSource.create("ADZUNA");
    const second = JobPostingSource.create("LINKEDIN");

    expect(first.equals(second)).toBe(false);
  });
});
