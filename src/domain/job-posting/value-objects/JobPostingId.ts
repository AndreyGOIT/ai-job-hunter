
import { randomUUID } from "node:crypto";

export class JobPostingId {
  private constructor(public readonly value: string) {}

  public static create(): JobPostingId {
    return new JobPostingId(randomUUID());
  }

  public static from(value: string): JobPostingId {
    const normalized = value.trim();

    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidV4Regex.test(normalized)) {
      throw new Error("Invalid JobPostingId format.");
    }

    return new JobPostingId(normalized);
  }

  public equals(other: JobPostingId): boolean {
    return this.value === other.value;
  }
}
