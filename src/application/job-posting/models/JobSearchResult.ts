export type JobSearchResult = {
  readonly id: string;
  readonly title: string;
  readonly companyName: string;
  readonly description: string;
  readonly location: string;
  readonly employmentType: string;
  readonly workMode: string | null;
  readonly status: string;

  readonly publications: readonly {
    readonly source: string;
    readonly externalId: string;
    readonly sourceUrl: string;
    readonly publicationStatus: string;
    readonly availabilityStatus: string;
  }[];
};
