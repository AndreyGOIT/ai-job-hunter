export class ExternalJobId {
  private constructor(public readonly value: string) {}

  public static create(value: string): ExternalJobId {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      throw new Error("External job ID cannot be empty");
    }

    return new ExternalJobId(normalizedValue);
  }

  public static from(value: string): ExternalJobId {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      throw new Error("External job ID cannot be empty");
    }

    return new ExternalJobId(normalizedValue);
  }

  public equals(other: ExternalJobId): boolean {
    return this.value === other.value;
  }
}
