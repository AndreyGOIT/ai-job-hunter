export type AvailabilityStatusValue = "AVAILABLE" | "UNAVAILABLE";

export class AvailabilityStatus {
  private constructor(public readonly value: AvailabilityStatusValue) {}

  public static create(value: AvailabilityStatusValue): AvailabilityStatus {
    if (value !== "AVAILABLE" && value !== "UNAVAILABLE") {
      throw new Error(`Invalid availability status: ${value}`);
    }

    return new AvailabilityStatus(value);
  }

  public equals(other: AvailabilityStatus): boolean {
    return this.value === other.value;
  }
}
