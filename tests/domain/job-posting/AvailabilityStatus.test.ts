import { describe, expect, it } from "vitest";
import { AvailabilityStatus } from "../../../src/domain/job-posting/value-objects/AvailabilityStatus";

describe("AvailabilityStatus Value Object", () => {
  it("creates an AVAILABLE availability status", () => {
    const status = AvailabilityStatus.create("AVAILABLE");

    expect(status.value).toBe("AVAILABLE");
  });

  it("creates an UNAVAILABLE availability status", () => {
    const status = AvailabilityStatus.create("UNAVAILABLE");

    expect(status.value).toBe("UNAVAILABLE");
  });

  it("rejects an invalid availability status", () => {
    expect(() =>
      AvailabilityStatus.create("UNKNOWN" as "AVAILABLE" | "UNAVAILABLE"),
    ).toThrow("Invalid availability status: UNKNOWN");
  });

  it("considers statuses with the same value equal", () => {
    const first = AvailabilityStatus.create("AVAILABLE");
    const second = AvailabilityStatus.create("AVAILABLE");

    expect(first.equals(second)).toBe(true);
  });

  it("considers different statuses not equal", () => {
    const available = AvailabilityStatus.create("AVAILABLE");
    const unavailable = AvailabilityStatus.create("UNAVAILABLE");

    expect(available.equals(unavailable)).toBe(false);
  });
});
