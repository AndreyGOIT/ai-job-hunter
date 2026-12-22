
import { describe, expect, it } from "vitest";

import { ExternalJobPublicationId } from "../../../src/domain/job-posting/value-objects/ExternalJobPublicationId";

describe("ExternalJobPublicationId Value Object", () => {
  it("creates an external job publication ID", () => {
    const id = ExternalJobPublicationId.create();

    expect(id).toBeInstanceOf(ExternalJobPublicationId);
  });

  it("generates a valid UUID v4", () => {
    const id = ExternalJobPublicationId.create();

    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(id.value).toMatch(uuidV4Regex);
  });

  it("generates unique IDs", () => {
    const first = ExternalJobPublicationId.create();
    const second = ExternalJobPublicationId.create();

    expect(first.value).not.toBe(second.value);
  });

  it("restores an external job publication ID from a valid UUID v4", () => {
    const id = ExternalJobPublicationId.from(
      "550e8400-e29b-41d4-a716-446655440000",
    );

    expect(id).toBeInstanceOf(ExternalJobPublicationId);
    expect(id.value).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("trims surrounding whitespace when restoring", () => {
    const id = ExternalJobPublicationId.from(
      "  550e8400-e29b-41d4-a716-446655440000  ",
    );

    expect(id.value).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("rejects an invalid UUID format", () => {
    expect(() => ExternalJobPublicationId.from("not-a-uuid")).toThrow();
  });

  it("rejects a UUID with an invalid version", () => {
    expect(() =>
      ExternalJobPublicationId.from(
        "550e8400-e29b-11d4-a716-446655440000",
      ),
    ).toThrow();
  });

  it("rejects an empty string", () => {
    expect(() => ExternalJobPublicationId.from("")).toThrow();
  });

  it("rejects a whitespace-only string", () => {
    expect(() => ExternalJobPublicationId.from("   ")).toThrow();
  });

  it("considers IDs with the same value equal", () => {
    const value = "550e8400-e29b-41d4-a716-446655440000";

    const first = ExternalJobPublicationId.from(value);
    const second = ExternalJobPublicationId.from(value);

    expect(first.equals(second)).toBe(true);
  });

  it("considers IDs with different values different", () => {
    const first = ExternalJobPublicationId.create();
    const second = ExternalJobPublicationId.create();

    expect(first.equals(second)).toBe(false);
  });
});
