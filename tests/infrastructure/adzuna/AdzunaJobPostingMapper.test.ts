import { describe, expect, it } from "vitest";

import { AdzunaJobPostingMapper } from "../../../src/infrastructure/adzuna/AdzunaJobPostingMapper";

describe("AdzunaJobPostingMapper", () => {
  it("maps an Adzuna job response into an IncomingJobPublication", () => {
    const adzunaJob = {
      id: "129698749",
      title: "Javascript Developer",
      description: "JavaScript Developer Corporate ...",
      redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698749",
      contract_type: "permanent",
      contract_time: "full_time",
      company: {
        display_name: "Corporate Project Solutions",
      },
      location: {
        area: ["UK", "South East England", "Buckinghamshire", "Marlow"],
        display_name: "Marlow, Buckinghamshire",
      },
    };
    const observedAt = new Date("2026-12-23T10:00:00.000Z");
    const mapper = new AdzunaJobPostingMapper();

    const publication = mapper.map(adzunaJob, observedAt);

    expect(publication.externalId.value).toBe("129698749");
    expect(publication.sourceUrl).toBe(adzunaJob.redirect_url);
    expect(publication.title.value).toBe("Javascript Developer");
    expect(publication.companyName.value).toBe(
      "Corporate Project Solutions",
    );
    expect(publication.description.value).toBe(
      "JavaScript Developer Corporate ...",
    );
    expect(publication.source.value).toBe("ADZUNA");
    expect(publication.location.value).toBe("Marlow, Buckinghamshire");
    expect(publication.employmentType.value).toBe("FULL_TIME");
    expect(publication.workMode).toBeUndefined();
    expect(publication.publicationStatus.value).toBe("OPEN");
    expect(publication.observedAt).toBe(observedAt);
  });

  it("throws for an unsupported Adzuna contract type", () => {
    const adzunaJob = {
      id: "129698749",
      title: "Javascript Developer",
      description: "JavaScript Developer Corporate ...",
      redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698749",
      contract_type: "temporary",
      company: {
        display_name: "Corporate Project Solutions",
      },
      location: {
        area: ["UK", "South East England", "Buckinghamshire", "Marlow"],
        display_name: "Marlow, Buckinghamshire",
      },
    };
    const mapper = new AdzunaJobPostingMapper();
    const observedAt = new Date("2026-12-23T10:00:00.000Z");

    expect(() => mapper.map(adzunaJob, observedAt)).toThrow(
      "Unsupported Adzuna contract type: temporary",
    );
  });

  it("maps a permanent full-time Adzuna job to FULL_TIME", () => {
    const adzunaJob = {
      id: "129698750",
      title: "Software Developer",
      description: "Software Developer ...",
      redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698750",
      contract_type: "permanent",
      contract_time: "full_time",
      company: {
        display_name: "Example Company",
      },
      location: {
        area: ["UK", "London"],
        display_name: "London",
      },
    };

    const mapper = new AdzunaJobPostingMapper();
    const observedAt = new Date("2026-12-23T10:00:00.000Z");

    const publication = mapper.map(adzunaJob, observedAt);

    expect(publication.employmentType.value).toBe("FULL_TIME");
  });

  it("maps a permanent part-time Adzuna job to PART_TIME", () => {
    const adzunaJob = {
      id: "129698751",
      title: "Part-time Software Developer",
      description: "Part-time Software Developer ...",
      redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698751",
      contract_type: "permanent",
      contract_time: "part_time",
      company: {
        display_name: "Example Company",
      },
      location: {
        area: ["UK", "London"],
        display_name: "London",
      },
    };

    const mapper = new AdzunaJobPostingMapper();
    const observedAt = new Date("2026-12-23T10:00:00.000Z");

    const publication = mapper.map(adzunaJob, observedAt);

    expect(publication.employmentType.value).toBe("PART_TIME");
  });
});
