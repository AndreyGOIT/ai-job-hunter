import type { ExternalJobPublicationRepository } from "../../application/job-posting/ports/ExternalJobPublicationRepository";
import { ExternalJobPublication } from "../../domain/job-posting/entities/ExternalJobPublication";
import { ExternalJobId } from "../../domain/job-posting/value-objects/ExternalJobId";
import { JobPostingId } from "../../domain/job-posting/value-objects/JobPostingId";
import { JobPostingSource } from "../../domain/job-posting/value-objects/JobPostingSource";
import {
  ExternalJobPublicationMapper,
  type ExternalJobPublicationPersistenceData,
} from "./ExternalJobPublicationMapper";
import type { Prisma } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";

type PrismaExternalJobPublicationModel = Pick<
  Prisma.TransactionClient["externalJobPublication"],
  "upsert" | "findUnique" | "findMany"
>;

export class PrismaExternalJobPublicationRepository implements ExternalJobPublicationRepository {
  private readonly mapper = new ExternalJobPublicationMapper();
  private readonly publicationModel: PrismaExternalJobPublicationModel;

  constructor(
    client?: Pick<Prisma.TransactionClient, "externalJobPublication">,
  ) {
    this.publicationModel = (
      client ?? getPrismaClient()
    ).externalJobPublication;
  }

  public async save(publication: ExternalJobPublication): Promise<void> {
    const data: ExternalJobPublicationPersistenceData =
      this.mapper.toPersistence(publication);

    await this.publicationModel.upsert({
      where: {
        source_externalId: {
          source: data.source,
          externalId: data.externalId,
        },
      },
      create: data,
      update: {
        jobPostingId: data.jobPostingId,
        sourceUrl: data.sourceUrl,
        publicationStatus: data.publicationStatus,
        availabilityStatus: data.availabilityStatus,
        lastSeenAt: data.lastSeenAt,
        unavailableAt: data.unavailableAt,
      },
    });
  }

  public async findBySourceAndExternalId(
    source: JobPostingSource,
    externalId: ExternalJobId,
  ): Promise<ExternalJobPublication | null> {
    const record = await this.publicationModel.findUnique({
      where: {
        source_externalId: {
          source: source.value,
          externalId: externalId.value,
        },
      },
    });

    if (!record) {
      return null;
    }

    return this.mapper.toDomain(record);
  }

  public async findByJobPostingId(
    jobPostingId: JobPostingId,
  ): Promise<readonly ExternalJobPublication[]> {
    const records = await this.publicationModel.findMany({
      where: { jobPostingId: jobPostingId.value },
    });

    return records.map((record) => this.mapper.toDomain(record));
  }
}
