import "dotenv/config";

import { FetchIncomingJobPublications } from "../src/application/job-posting/use-cases/FetchIncomingJobPublications";
import { AdzunaJobSource } from "../src/infrastructure/adzuna/AdzunaJobSource";
import { loadAdzunaRuntimeConfiguration } from "../src/infrastructure/adzuna/AdzunaRuntimeConfiguration";
import { JobSearchCriteria } from "../src/application/job-posting/queries/JobSearchCriteria";

async function run(): Promise<void> {
  const configuration = loadAdzunaRuntimeConfiguration({
    country: process.env.ADZUNA_COUNTRY ?? "gb",
  });
  const jobSource = new AdzunaJobSource(configuration);
  const fetchIncomingJobPublications = new FetchIncomingJobPublications(
    jobSource,
  );
  const criteria = JobSearchCriteria.create({
    keywords: "software developer",
  });

  const publications = await fetchIncomingJobPublications.execute(criteria);

  console.info(`Received ${publications.length} Adzuna job publications.`);

  for (const publication of publications.slice(0, 3)) {
    console.info({
      title: publication.title.value,
      company: publication.companyName.value,
      location: publication.location.value,
    });
  }
}

run().catch((error: unknown) => {
  if (
    error instanceof Error &&
    error.message ===
      "Missing Adzuna credentials: set ADZUNA_APP_ID and ADZUNA_APP_KEY"
  ) {
    console.error(error.message);
  } else {
    console.error("Adzuna smoke test failed:", error);
  }

  process.exitCode = 1;
});
