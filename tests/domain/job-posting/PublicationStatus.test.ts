
import { describe, expect, it } from "vitest";

import { PublicationStatus } from "../../../src/domain/job-posting/value-objects/PublicationStatus";

describe("PublicationStatus Value Object", () => {
  it("creates an OPEN publication status", () => {
    const status = PublicationStatus.create("OPEN");

    expect(status).toBeInstanceOf(PublicationStatus);
    expect(status.value).toBe("OPEN");
  });

  it("creates a CLOSED publication status", () => {
    const status = PublicationStatus.create("CLOSED");

    expect(status).toBeInstanceOf(PublicationStatus);
    expect(status.value).toBe("CLOSED");
  });

  it("rejects an invalid publication status", () => {
    expect(() =>
      PublicationStatus.create("UNKNOWN" as "OPEN" | "CLOSED"),
    ).toThrow("Invalid publication status: UNKNOWN");
  });

  it("considers statuses with the same value equal", () => {
    const first = PublicationStatus.create("OPEN");
    const second = PublicationStatus.create("OPEN");

    expect(first.equals(second)).toBe(true);
  });

  it("considers different statuses not equal", () => {
    const open = PublicationStatus.create("OPEN");
    const closed = PublicationStatus.create("CLOSED");

    expect(open.equals(closed)).toBe(false);
  });
});
