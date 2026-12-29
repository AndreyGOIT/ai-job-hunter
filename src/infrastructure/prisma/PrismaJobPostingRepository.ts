import type { JobPostingRepository } from "../../application/job-posting/ports/JobPostingRepository";
import { JobPosting } from "../../domain/job-posting/entities/JobPosting";
import { JobPostingId } from "../../domain/job-posting/value-objects/JobPostingId";
import {
  JobPostingMapper,
  type JobPostingPersistenceData,
} from "./JobPostingMapper";
import type { Prisma } from "../../generated/prisma/client";
import { getPrismaClient } from "./prismaClient";

type PrismaJobPostingModel = Pick<
  Prisma.TransactionClient["jobPosting"],
  "upsert" | "findUnique"
>;

export class PrismaJobPostingRepository implements JobPostingRepository {
  private readonly mapper = new JobPostingMapper();
  private readonly postingModel: PrismaJobPostingModel;

  constructor(client?: Pick<Prisma.TransactionClient, "jobPosting">) {
    this.postingModel = (client ?? getPrismaClient()).jobPosting;
  }

  public async save(posting: JobPosting): Promise<void> {
    const data: JobPostingPersistenceData = this.mapper.toPersistence(posting);

    await this.postingModel.upsert({
      where: { id: data.id },
      create: data,
      update: {
        title: data.title,
        companyName: data.companyName,
        description: data.description,
        location: data.location,
        employmentType: data.employmentType,
        workMode: data.workMode,
        status: data.status,
      },
    });
  }

  public async findById(id: JobPostingId): Promise<JobPosting | null> {
    const record = await this.postingModel.findUnique({
      where: { id: id.value },
    });

    if (!record) {
      return null;
    }

    return this.mapper.toDomain(record);
  }
}
