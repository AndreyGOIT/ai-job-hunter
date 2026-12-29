import { ExternalJobPublicationId } from "../value-objects/ExternalJobPublicationId";
import { JobPostingId } from "../value-objects/JobPostingId";
import { JobPostingSource } from "../value-objects/JobPostingSource";
import { ExternalJobId } from "../value-objects/ExternalJobId";
import { PublicationStatus } from "../value-objects/PublicationStatus";
import { AvailabilityStatus } from "../value-objects/AvailabilityStatus";

export type ExternalJobPublicationProps = {
  id: ExternalJobPublicationId;
  jobPostingId: JobPostingId;
  source: JobPostingSource;
  externalId: ExternalJobId;
  publicationStatus: PublicationStatus;
  availabilityStatus: AvailabilityStatus;
  firstSeenAt: Date;
  lastSeenAt: Date;
  unavailableAt: Date | null;
  sourceUrl: string;
};

export type CreateExternalJobPublicationProps = {
  id: ExternalJobPublicationId;
  jobPostingId: JobPostingId;
  source: JobPostingSource;
  externalId: ExternalJobId;
  publicationStatus: PublicationStatus;
  firstSeenAt: Date;
  sourceUrl: string;
};

export class ExternalJobPublication {
  private constructor(private readonly props: ExternalJobPublicationProps) {}

  public static create(
    props: CreateExternalJobPublicationProps,
  ): ExternalJobPublication {
    if (Number.isNaN(props.firstSeenAt.getTime())) {
      throw new Error("Invalid firstSeenAt date.");
    }

    const firstSeenAt = new Date(props.firstSeenAt.getTime());

    return new ExternalJobPublication({
      id: props.id,
      jobPostingId: props.jobPostingId,
      source: props.source,
      externalId: props.externalId,
      sourceUrl: props.sourceUrl,
      publicationStatus: props.publicationStatus,
      availabilityStatus: AvailabilityStatus.create("AVAILABLE"),
      firstSeenAt,
      lastSeenAt: new Date(firstSeenAt.getTime()),
      unavailableAt: null,
    });
  }

  public static reconstitute(
    props: ExternalJobPublicationProps,
  ): ExternalJobPublication {
    const { firstSeenAt, lastSeenAt, unavailableAt, availabilityStatus } =
      props;

    if (
      Number.isNaN(firstSeenAt.getTime()) ||
      Number.isNaN(lastSeenAt.getTime())
    ) {
      throw new Error("Invalid publication date.");
    }

    if (unavailableAt !== null && Number.isNaN(unavailableAt.getTime())) {
      throw new Error("Invalid unavailableAt date.");
    }

    if (firstSeenAt.getTime() > lastSeenAt.getTime()) {
      throw new Error("firstSeenAt cannot be later than lastSeenAt.");
    }

    if (availabilityStatus.value === "AVAILABLE" && unavailableAt !== null) {
      throw new Error("Available publication cannot have unavailableAt.");
    }

    if (availabilityStatus.value === "UNAVAILABLE" && unavailableAt === null) {
      throw new Error("Unavailable publication must have unavailableAt.");
    }

    if (
      unavailableAt !== null &&
      unavailableAt.getTime() < lastSeenAt.getTime()
    ) {
      throw new Error("unavailableAt cannot precede lastSeenAt.");
    }

    return new ExternalJobPublication({
      ...props,
      firstSeenAt: new Date(firstSeenAt.getTime()),
      lastSeenAt: new Date(lastSeenAt.getTime()),
      unavailableAt:
        unavailableAt === null ? null : new Date(unavailableAt.getTime()),
    });
  }

  public markUnavailable(at: Date): void {
    if (Number.isNaN(at.getTime())) {
      throw new Error("Invalid unavailableAt date.");
    }

    if (at.getTime() < this.props.lastSeenAt.getTime()) {
      throw new Error("unavailableAt cannot precede lastSeenAt.");
    }

    if (this.props.availabilityStatus.value === "UNAVAILABLE") {
      return;
    }

    this.props.availabilityStatus = AvailabilityStatus.create("UNAVAILABLE");
    this.props.unavailableAt = new Date(at.getTime());
  }

  public markAvailable(at: Date): void {
    if (Number.isNaN(at.getTime())) {
      throw new Error("Invalid availableAt date.");
    }

    if (at.getTime() < this.props.lastSeenAt.getTime()) {
      throw new Error("availableAt cannot precede lastSeenAt.");
    }

    if (
      this.props.availabilityStatus.value === "UNAVAILABLE" &&
      at.getTime() < this.props.unavailableAt!.getTime()
    ) {
      throw new Error("availableAt cannot precede unavailableAt.");
    }

    this.props.availabilityStatus = AvailabilityStatus.create("AVAILABLE");
    this.props.unavailableAt = null;
    this.props.lastSeenAt = new Date(at.getTime());
  }

  public updatePublicationStatus(
    status: PublicationStatus,
    observedAt: Date,
  ): void {
    if (Number.isNaN(observedAt.getTime())) {
      throw new Error("Invalid observedAt date.");
    }

    if (observedAt.getTime() < this.props.lastSeenAt.getTime()) {
      throw new Error("observedAt cannot precede lastSeenAt.");
    }

    this.props.publicationStatus = status;
    this.props.availabilityStatus = AvailabilityStatus.create("AVAILABLE");
    this.props.unavailableAt = null;
    this.props.lastSeenAt = new Date(observedAt.getTime());
  }

  public reassignJobPosting(jobPostingId: JobPostingId): void {
    if (this.props.jobPostingId.equals(jobPostingId)) {
      return;
    }

    this.props.jobPostingId = jobPostingId;
  }

  public updateSourceUrl(sourceUrl: string): void {
    this.props.sourceUrl = sourceUrl;
  }

  public get id(): ExternalJobPublicationId {
    return this.props.id;
  }

  public get jobPostingId(): JobPostingId {
    return this.props.jobPostingId;
  }

  public get source(): JobPostingSource {
    return this.props.source;
  }

  public get externalId(): ExternalJobId {
    return this.props.externalId;
  }

  public get sourceUrl(): string {
    return this.props.sourceUrl;
  }

  public get publicationStatus(): PublicationStatus {
    return this.props.publicationStatus;
  }

  public get availabilityStatus(): AvailabilityStatus {
    return this.props.availabilityStatus;
  }

  public get firstSeenAt(): Date {
    return new Date(this.props.firstSeenAt.getTime());
  }

  public get lastSeenAt(): Date {
    return new Date(this.props.lastSeenAt.getTime());
  }

  public get unavailableAt(): Date | null {
    return this.props.unavailableAt
      ? new Date(this.props.unavailableAt.getTime())
      : null;
  }

  public equals(other: ExternalJobPublication): boolean {
    return this.id.equals(other.id);
  }
}
