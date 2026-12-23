import { afterEach, describe, expect, it, vi } from "vitest";

import { AdzunaJobSource } from "../../../src/infrastructure/adzuna/AdzunaJobSource";

import { JobSearchCriteria } from "../../../src/application/job-posting/queries/JobSearchCriteria";

import { EmploymentType } from "../../../src/domain/profile/value-objects/EmploymentType";

describe("AdzunaJobSource", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches Adzuna jobs and maps them into incoming job publications", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        results: [
          {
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
          },
          {
            id: "129698750",
            title: "Incomplete Employment Data",
            description: "This job has incomplete employment data.",
            redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698750",
            company: {
              display_name: "Incomplete Company",
            },
            location: {
              area: ["UK"],
              display_name: "London",
            },
          },
          {
            id: "129698751",
            title: "Second Valid Job",
            description: "Second valid job description.",
            redirect_url: "https://adzuna.co.uk/jobs/land/ad/129698751",
            contract_type: "permanent",
            contract_time: "full_time",
            company: {
              display_name: "Second Company",
            },
            location: {
              area: ["UK"],
              display_name: "London",
            },
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const jobSource = new AdzunaJobSource({
      appId: "test-app-id",
      appKey: "test-app-key",
      country: "gb",
    });

    const criteria = JobSearchCriteria.create({
      keywords: "full stack developer",
      location: "Helsinki",
      page: 2,
      resultsPerPage: 10,
    });

    const publications = await jobSource.fetch(criteria);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.adzuna.com/v1/api/jobs/gb/search/2?app_id=test-app-id&app_key=test-app-key&results_per_page=10&what=full+stack+developer&where=Helsinki",
    );
    expect(publications).toHaveLength(2);
    expect(publications[0].externalId.value).toBe("129698749");
    expect(publications[0].sourceUrl).toBe(
      "https://adzuna.co.uk/jobs/land/ad/129698749",
    );
    expect(publications[0].title.value).toBe("Javascript Developer");
    expect(publications[0].workMode).toBeUndefined();
    expect(publications[0].observedAt).toBeInstanceOf(Date);
    expect(publications[0].observedAt).toBe(publications[1].observedAt);
  });

  it.each([
    ["FULL_TIME", "full_time"],
    ["PART_TIME", "part_time"],
    ["CONTRACT", "contract"],
  ] as const)(
    "adds the %s employment filter to the Adzuna request",
    async (employmentType, expectedParameter) => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          results: [],
        }),
      });

      vi.stubGlobal("fetch", fetchMock);

      const jobSource = new AdzunaJobSource({
        appId: "test-app-id",
        appKey: "test-app-key",
        country: "gb",
      });

      const criteria = JobSearchCriteria.create({
        keywords: "software developer",
        employmentType: EmploymentType.create(employmentType),
      });

      await jobSource.fetch(criteria);

      const requestedUrl = new URL(fetchMock.mock.calls[0][0] as string);

      expect(requestedUrl.searchParams.get(expectedParameter)).toBe("1");

      const employmentParameters = ["full_time", "part_time", "contract"];

      for (const parameter of employmentParameters) {
        if (parameter !== expectedParameter) {
          expect(requestedUrl.searchParams.has(parameter)).toBe(false);
        }
      }
    },
  );

  it("does not add employment filters when employment type is not specified", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        results: [],
      }),
    });

    vi.stubGlobal("fetch", fetchMock);

    const jobSource = new AdzunaJobSource({
      appId: "test-app-id",
      appKey: "test-app-key",
      country: "gb",
    });

    const criteria = JobSearchCriteria.create({
      keywords: "software developer",
    });

    await jobSource.fetch(criteria);

    const requestedUrl = new URL(fetchMock.mock.calls[0][0] as string);

    expect(requestedUrl.searchParams.has("full_time")).toBe(false);
    expect(requestedUrl.searchParams.has("part_time")).toBe(false);
    expect(requestedUrl.searchParams.has("contract")).toBe(false);
  });

  it("throws when Adzuna returns an HTTP error response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    });
    vi.stubGlobal("fetch", fetchMock);
    const jobSource = new AdzunaJobSource({
      appId: "test-app-id",
      appKey: "test-app-key",
      country: "gb",
    });

    const criteria = JobSearchCriteria.create({
      keywords: "software developer",
    });

    await expect(jobSource.fetch(criteria)).rejects.toThrow(
      "Adzuna request failed with status: 401",
    );
  });
});
