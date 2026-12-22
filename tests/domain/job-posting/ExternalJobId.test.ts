
import { describe, expect, it } from "vitest";

import { ExternalJobId } from "../../../src/domain/job-posting/value-objects/ExternalJobId";

describe("ExternalJobId Value Object", () => {
  it("creates an external job ID from a string", () => {
    const externalId = ExternalJobId.create("12345");

    expect(externalId).toBeInstanceOf(ExternalJobId);
  });

  it("returns its external ID value", () => {
    const externalId = ExternalJobId.create("12345");

    expect(externalId.value).toBe("12345");
  });

  it("trims surrounding whitespace when creating", () => {
    const externalId = ExternalJobId.create("  12345  ");

    expect(externalId.value).toBe("12345");
  });

  it("accepts different external ID formats", () => {
    const numeric = ExternalJobId.create("12345");
    const slug = ExternalJobId.create("senior-developer-helsinki");
    const uuid = ExternalJobId.create("550e8400-e29b-41d4-a716-446655440000");

    expect(numeric.value).toBe("12345");
    expect(slug.value).toBe("senior-developer-helsinki");
    expect(uuid.value).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("rejects an empty external ID", () => {
    expect(() => ExternalJobId.create("")).toThrow();
  });

  it("rejects a whitespace-only external ID", () => {
    expect(() => ExternalJobId.create("   ")).toThrow();
  });

  it("restores an external ID from an existing string", () => {
    const externalId = ExternalJobId.from("12345");

    expect(externalId).toBeInstanceOf(ExternalJobId);
    expect(externalId.value).toBe("12345");
  });

  it("trims surrounding whitespace when restoring", () => {
    const externalId = ExternalJobId.from("  12345  ");

    expect(externalId.value).toBe("12345");
  });

  it("rejects an empty external ID when restoring", () => {
    expect(() => ExternalJobId.from("")).toThrow();
  });

  it("rejects a whitespace-only external ID when restoring", () => {
    expect(() => ExternalJobId.from("   ")).toThrow();
  });

  it("considers external IDs with the same value equal", () => {
    const first = ExternalJobId.create("12345");
    const second = ExternalJobId.create("12345");

    expect(first.equals(second)).toBe(true);
  });

  it("considers external IDs with different values different", () => {
    const first = ExternalJobId.create("12345");
    const second = ExternalJobId.create("67890");

    expect(first.equals(second)).toBe(false);
  });
});
