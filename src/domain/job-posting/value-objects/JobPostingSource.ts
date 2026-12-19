
export class JobPostingSource {
  private constructor(public readonly value: string) {}

  public static create(value: string): JobPostingSource {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      throw new Error("Job posting source cannot be empty");
    }

    return new JobPostingSource(normalizedValue);
  }

  public equals(other: JobPostingSource): boolean {
    return this.value === other.value;
  }
}
