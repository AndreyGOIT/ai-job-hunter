# Domain Model

## 1. Purpose

This document describes the domain model of AI Job Hunter.

It defines the core domain concepts, aggregate boundaries, business responsibilities, and architectural rules that guide the development of the application.

The domain model is designed to represent candidates, their professional profiles, and job opportunities independently of external job boards, infrastructure, and presentation technologies.

The document distinguishes between:

- **Implemented** — domain concepts and behavior currently represented in the codebase.
- **Planned** — concepts and behavior agreed upon as future architectural directions but not yet implemented.

Planned concepts must not be treated as existing application functionality.

---

## 2. System Boundaries

AI Job Hunter is responsible for:

- managing users and their professional profiles;
- acquiring job opportunity data from external sources;
- representing job opportunities using a normalized domain model;
- matching professional profiles with job opportunities;
- supporting future job application management and AI-assisted career workflows.

### Architectural boundaries

The application follows Clean Architecture principles.

The Domain layer contains business concepts, entities, value objects, and domain rules.

The Application layer coordinates use cases and interactions between domain objects and repository abstractions.

The Infrastructure layer implements persistence, external integrations, and technical mechanisms.

The Presentation layer exposes application functionality through user interfaces and application endpoints.

The Domain layer must not depend on:

- Prisma or database-specific models;
- external job board APIs;
- scraping implementations;
- Clerk or other authentication providers;
- Next.js or React;
- UI-specific data structures.

### External identity

External authentication identities are mapped to internal users through an application-level identity mechanism.

`UserIdentity` is currently represented through Application ports and Infrastructure persistence.

It is not part of the Domain User Aggregate.

The Domain User is identified exclusively by its internal `UserId`.

---

## 3. Ubiquitous Language

The following terms define the shared language used throughout the application.

| Term                     | Definition                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| User                     | A registered user of AI Job Hunter                                                            |
| Professional Profile     | A representation of a candidate's professional identity and job-search preferences            |
| Job Posting              | A normalized representation of a job opportunity                                              |
| External Job Publication | A publication of a job opportunity on an external source                                      |
| Incoming Job Publication | External job data received but not yet reconciled with an existing Job Posting                |
| Job Source               | An external system from which job publication data originates                                 |
| Matching                 | The process of evaluating the relationship between a Professional Profile and a Job Posting   |
| Deduplication            | Identifying multiple external publications that represent the same real-world job opportunity |
| Merge                    | Combining duplicate Job Postings into one canonical Job Posting                               |

---

## 4. Implemented Domain Model

This section describes the domain model currently implemented in the codebase.

### 4.1 User Aggregate

**Aggregate Root:** `User`

The User Aggregate represents the internal identity of an application user.

Responsibilities:

- represent the user's internal identity;
- maintain the user's email address;
- maintain the user's preferred language.

The User Aggregate does not depend on external authentication providers.

The internal `UserId` is independent of Clerk or any other external identity identifier.

### 4.2 Professional Profile Aggregate

**Aggregate Root:** `ProfessionalProfile`

The ProfessionalProfile Aggregate represents a candidate's professional identity and job-search preferences.

Responsibilities:

- represent the candidate's desired position;
- maintain the candidate's skills;
- represent preferred work locations;
- represent preferred work modes;
- represent preferred employment types;
- validate profile data through domain value objects.

The ProfessionalProfile Aggregate is associated with a User through `UserId`.

It is an independent Aggregate Root rather than a child entity of the User Aggregate.

The current persistence model enforces a one-to-one relationship between User and ProfessionalProfile.

Initial preference concepts:

- `LocationPreference`
- `WorkMode`
- `EmploymentType`

### 4.3 Job Posting Aggregate

**Aggregate Root:** `JobPosting`

The JobPosting Aggregate represents a normalized job opportunity independently of the external source from which it was discovered.

Responsibilities:

- represent the advertised position;
- identify the organization offering the position;
- represent the job location;
- represent the job description;
- represent the employment type and work mode;
- identify the originating source in the current implementation;
- maintain the job posting's lifecycle status.

**Transition note:** The current implementation stores `JobPostingSource` directly in the JobPosting Aggregate because it initially represents a job posting from a single source. With the planned introduction of ExternalJobPublication, source-specific identity and publication data will belong to ExternalJobPublication rather than JobPosting.

The JobPosting Aggregate has its own internal `JobPostingId`.

It does not depend on external job board identifiers.

It does not contain references to ProfessionalProfile.

The JobPosting Aggregate is independent of external publication records.

Matching between a ProfessionalProfile and a JobPosting is a separate domain behavior.

---

## 5. Aggregate Boundaries and Relationships

The current and planned aggregate relationships are:

```text
User Aggregate
  └── User

ProfessionalProfile Aggregate
  └── ProfessionalProfile
        └── UserId (reference to User)

JobPosting Aggregate
  └── JobPosting

Planned:

ExternalJobPublication Aggregate
  └── ExternalJobPublication
        └── JobPostingId (reference to JobPosting)
```

Each Aggregate Root controls its own consistency boundary.

References between independent aggregates use identifiers rather than direct object references.

The Application layer coordinates operations that involve multiple aggregates.

Changes across independent aggregates may require eventual consistency rather than a single shared transaction.

---

## 6. Business Rules

### 6.1 User

- Every User has an internal unique `UserId`.
- External authentication identifiers are not domain user identifiers.
- External identity mapping is handled outside the Domain layer.

### 6.2 Professional Profile

- A User can have at most one ProfessionalProfile.
- A ProfessionalProfile belongs to exactly one User.
- The relationship is represented through `UserId`.
- Profile values must satisfy their corresponding domain value object invariants.

### 6.3 Job Posting

- Every JobPosting has an internal unique `JobPostingId`.
- A JobPosting represents one real-world job opportunity.
- A real-world job opportunity may be advertised through multiple external publications.
- External publication identifiers must not replace the internal JobPostingId.
- JobPosting must remain independent of external API and database representations.
- JobPosting status represents the lifecycle of the job opportunity, not a candidate's application workflow.

**Current implementation:** `JobPostingStatus` supports `OPEN` and `CLOSED`.

**Planned extension:** `UNKNOWN` will represent cases where reliable information is insufficient to determine whether a job opportunity is open or closed.

---

## 7. Planned Domain Model

The following concepts represent agreed architectural directions. They are not yet implemented as complete domain functionality.

### 7.1 External Job Publication

**Planned Aggregate Root:** `ExternalJobPublication`

An ExternalJobPublication represents one specific publication of a JobPosting on an external source.

One JobPosting may have multiple ExternalJobPublications.

Responsibilities:

- maintain the identity of an external publication;
- reference its associated JobPosting through `JobPostingId`;
- maintain the external source identifier;
- maintain the external publication identifier;
- preserve the publication's original data;
- track publication status;
- track availability status;
- maintain publication observation timestamps;
- preserve publication change history.

The external identity of a publication is determined by the combination:

`Source + externalId`

The internal `ExternalJobPublicationId` remains independent of the external identifier.

A publication must reference an existing JobPosting.

#### Publication Status

Publication status represents the job status reported by the external source.

Initial planned values:

- `OPEN`
- `CLOSED`

#### Availability Status

Availability status represents whether the application can currently discover and retrieve the external publication.

Initial planned values:

- `AVAILABLE`
- `UNAVAILABLE`

Publication status and availability status are independent dimensions.

For example, a publication may be `CLOSED` while remaining `AVAILABLE`.

Likewise, a publication may report `OPEN` while being temporarily `UNAVAILABLE` to the application.

#### Observation timestamps

The planned publication model includes:

- `firstSeenAt` — first successful observation by the application;
- `lastSeenAt` — most recent successful observation;
- `unavailableAt` — time when the publication was determined to be unavailable.

Previous availability periods must remain recoverable through publication history.

A temporary absence from an import result must not automatically be interpreted as a closed publication.

### 7.2 Incoming Job Publication

**Planned intermediate model:** `IncomingJobPublication`

IncomingJobPublication represents external job data received by the application but not yet reconciled with a JobPosting.

It is an intermediate representation used during acquisition and reconciliation.

It is not currently defined as an independent Domain Aggregate.

Responsibilities:

- preserve incoming external job data during processing;
- support reconciliation with existing JobPostings;
- support duplicate detection;
- allow retrying unsuccessful or incomplete reconciliation.

After successful reconciliation, an ExternalJobPublication is created or updated and associated with the appropriate JobPosting.

Ambiguous reconciliation results must remain unresolved until sufficient evidence is available.

### 7.3 Job Posting Reconciliation

**Planned Application behavior**

Reconciliation determines whether an incoming external publication represents:

- an existing JobPosting;
- a new JobPosting;
- an ambiguous or unresolved job opportunity.

The reconciliation process must distinguish between the identity of a real-world job opportunity and the identity of its external publications.

External publication identifiers are not sufficient to determine whether two publications represent the same job opportunity.

### 7.4 Job Posting Deduplication

**Planned domain and application behavior**

Multiple external publications may represent the same real-world job opportunity.

The application must be able to identify and associate such publications with one JobPosting.

Deduplication should consider available evidence and the confidence of the match.

Ambiguous matches must not be merged automatically without sufficient confidence.

The exact matching criteria and confidence thresholds remain to be defined.

### 7.5 Job Posting Status Aggregation

**Planned Application behavior**

The overall JobPosting status is derived from the status information of its associated ExternalJobPublications.

The overall status is stored in the JobPosting Aggregate to support efficient searching and filtering.

Initial business rules:

- A reliable `OPEN` publication is sufficient to classify the JobPosting as `OPEN`.
- A JobPosting may be classified as `CLOSED` only when all known publications are reliably confirmed `CLOSED`.
- Unavailable publications do not provide reliable evidence of closure.
- Insufficient information results in `UNKNOWN`, not an automatic transition to `CLOSED`.

The Application layer coordinates status recalculation.

The stored JobPosting status is a derived state rather than an independent source of truth.

Updates across independent aggregates may use eventual consistency.

The technical mechanism for retrying failed status recalculations remains to be defined.

### 7.6 Publication and Reconciliation History

**Planned behavior**

The application should preserve:

- changes to external publication data;
- publication status changes;
- availability transitions;
- changes in publication-to-JobPosting associations;
- reconciliation decisions.

History should support auditing, correction of incorrect associations, and future analytical functionality.

The exact persistence model and retention policy remain to be defined.

### 7.7 Job Posting Merge and Unmerge

**Planned Application use cases:**

- `MergeJobPostings`
- `UnmergeJobPostings`

Merge allows two JobPostings that represent the same real-world job opportunity to be consolidated.

The operation must:

- select a canonical JobPosting;
- preserve the identity of the merged JobPosting;
- record the merge relationship;
- reassign associated ExternalJobPublications;
- preserve sufficient history to support correction.

A merged JobPosting must not be physically deleted immediately.

The application must be able to resolve a merged JobPosting identifier to its canonical JobPosting.

Unmerge allows an incorrect merge to be reversed.

The operation must:

- restore the previous separation of JobPostings;
- restore publication associations using the recorded merge history;
- preserve the history of both the merge and its reversal;
- recalculate the status of affected JobPostings.

The detailed rules for publications discovered after a merge remain to be defined.

---

## 8. Future Domain Concepts

The following concepts may be introduced as the application evolves.

They are not part of the currently implemented domain model.

### Resume

Represents a candidate's professional experience, education, and qualifications in a structured form.

### Application

Represents a candidate's application for a specific JobPosting and its candidate-specific lifecycle.

### Company

Represents an organization offering job opportunities.

### Recruiter

Represents a person involved in recruitment.

### Interview

Represents an interview associated with a candidate's application.

### AI Recommendation

Represents an AI-assisted recommendation or evaluation related to a candidate and a job opportunity.

### Attachment

Represents a document or file associated with a candidate, resume, or application.

These concepts should be introduced only when actual application requirements justify their domain responsibilities and aggregate boundaries.

---

## 9. Design Principles

The domain model follows these principles:

1. **Explicit domain concepts** — business concepts should be represented through meaningful types and models.
2. **Single responsibility** — each domain object should have a clearly defined responsibility.
3. **Aggregate boundaries** — independent consistency boundaries should not be combined without a clear business reason.
4. **Identifier-based relationships** — references between aggregates should use identifiers.
5. **Infrastructure independence** — domain logic must not depend on databases, external APIs, or UI frameworks.
6. **Controlled complexity** — introduce abstractions and domain objects only when they provide clear business value.
7. **Test-driven development** — domain behavior should be developed and verified through focused tests.
8. **Evolution through explicit decisions** — significant architectural changes should be documented through Architecture Decision Records.

The domain model should evolve in response to real application requirements rather than speculative future functionality.
