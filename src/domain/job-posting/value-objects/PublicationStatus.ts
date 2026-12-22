export type PublicationStatusValue = "OPEN" | "CLOSED";

export class PublicationStatus {
  private constructor(public readonly value: PublicationStatusValue) {}

  public static create(value: PublicationStatusValue): PublicationStatus {
    if (value !== "OPEN" && value !== "CLOSED") {
      throw new Error(`Invalid publication status: ${value}`);
    }

    return new PublicationStatus(value);
  }

  public equals(other: PublicationStatus): boolean {
    return this.value === other.value;
  }
}
