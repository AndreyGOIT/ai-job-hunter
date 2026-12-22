import { randomUUID } from "node:crypto";

export class ExternalJobPublicationId {
  private constructor(public readonly value: string) {}

  public static create(): ExternalJobPublicationId {
    return new ExternalJobPublicationId(randomUUID());
  }

  public static from(value: string): ExternalJobPublicationId {
    const normalized = value.trim();

    const uuidV4Regex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidV4Regex.test(normalized)) {
      throw new Error("Invalid ExternalJobPublicationId format.");
    }

    return new ExternalJobPublicationId(normalized);
  }

  public equals(other: ExternalJobPublicationId): boolean {
    return this.value === other.value;
  }
}
