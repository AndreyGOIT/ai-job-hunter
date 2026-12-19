# ADR-011: Multi-Source Job Posting Aggregation

- **Status:** Accepted
- **Date:** 2026-12-19
- **Related ADRs:** ADR-010 — Job Posting Domain Model

## 1. Context

The initial JobPosting domain model introduced in ADR-010 represents a normalized job opportunity independently of external job board identifiers.

The initial implementation associates a JobPosting with a single JobPostingSource.

However, the same real-world job opportunity may be advertised through multiple external sources, such as job boards, recruitment platforms, or company career pages.

These external publications may contain different identifiers, descriptions, URLs, and status information while referring to the same underlying job opportunity.

Treating every external publication as a separate JobPosting would introduce duplicate opportunities into the application and complicate search, matching, and application tracking.

The domain model therefore needs to distinguish between:

- the real-world job opportunity;
- each external publication of that opportunity;
- incoming external data awaiting reconciliation.

## 2. Decision

The domain model distinguishes between JobPosting and ExternalJobPublication.

### JobPosting

JobPosting represents one real-world job opportunity.

It remains an independent Aggregate Root with its own internal JobPostingId.

It contains normalized job information and an aggregated lifecycle status.

A JobPosting may be associated with multiple ExternalJobPublications.

### ExternalJobPublication

ExternalJobPublication represents one specific publication of a JobPosting on an external source.

It is an independent Aggregate Root with its own internal ExternalJobPublicationId.

It references its associated JobPosting through JobPostingId.

It maintains source-specific identity, publication data, status, availability, observation timestamps, and publication history.

### IncomingJobPublication

IncomingJobPublication represents external data received by the application but not yet reconciled with an existing JobPosting.

It is an intermediate Application Layer model, not an independent Domain Aggregate at this stage.

## 3. Publication Identity

An external publication is identified by the combination of:

`Source + externalId`

The internal ExternalJobPublicationId remains independent of the external identifier.

The following rules apply:

- External identifiers must not replace internal domain identifiers.
- A source-specific external identifier must be unique within its source.
- A change in the external identifier represents a different external publication.
- Previous publication records must remain available for historical traceability.

A new external publication may still be associated with an existing JobPosting after reconciliation.

Source-specific identity belongs to ExternalJobPublication rather than JobPosting.

## 4. Incoming Data and Reconciliation

The Application layer coordinates the reconciliation of incoming external data.

Reconciliation determines whether an incoming publication represents:

- an existing JobPosting;
- a new JobPosting;
- an ambiguous or unresolved job opportunity.

After successful reconciliation, the application creates or updates an ExternalJobPublication and associates it with the appropriate JobPosting.

Ambiguous or unresolved incoming publications must be preserved for subsequent resolution. They must not be automatically associated with an existing JobPosting or result in the creation of a new JobPosting without sufficient evidence.

The reconciliation process must support:

- idempotent processing;
- retrying unsuccessful operations;
- preserving unresolved cases;
- distinguishing publication identity from real-world job opportunity identity.

Repeated processing of the same incoming publication must not create duplicate publication records or duplicate JobPostings.

The exact technical mechanisms for idempotency, retries, and failure handling remain open design decisions.

## 5. Publication Lifecycle

Publication status and availability status represent two independent dimensions.

### PublicationStatus

PublicationStatus represents the job status reported by the external source.

Initial values:

- `OPEN`
- `CLOSED`

### AvailabilityStatus

AvailabilityStatus represents whether the application can currently discover and retrieve the external publication.

Initial values:

- `AVAILABLE`
- `UNAVAILABLE`

The following rules apply:

- A CLOSED publication may remain AVAILABLE.
- An OPEN publication may become temporarily UNAVAILABLE.
- UNAVAILABLE must not be interpreted as CLOSED.
- Temporary absence from an import result must not automatically change publication status to CLOSED.
- When availability changes, the last known PublicationStatus is preserved.

## 6. Publication History and Observation Timestamps

The application preserves the current publication state and its relevant change history.

The planned observation timestamps are:

- `firstSeenAt` — first successful observation by the application.
- `lastSeenAt` — most recent successful observation.
- `unavailableAt` — time when the publication was determined to be unavailable.

These timestamps represent observations made by the application, not necessarily the actual publication or closure dates reported by the employer.

When an unavailable publication becomes available again:

- its availability status returns to AVAILABLE;
- unavailableAt is reset;
- previous availability transitions remain preserved in history.

Publication history must preserve relevant changes to:

- publication status;
- availability status;
- publication data, including job title, description, and location;
- publication-to-JobPosting associations;
- reconciliation decisions.

The history model is intended for auditing, correction, and future analytical functionality.

The architectural approach is Current State + History. Event Sourcing is not adopted.

The exact persistence model and retention policy remain to be defined.

## 7. Aggregated JobPosting Status

The overall JobPosting status is derived from the status information of its associated ExternalJobPublications.

The initial status model consists of:

- `OPEN`
- `CLOSED`
- `UNKNOWN`

The following rules apply:

1. A sufficiently reliable OPEN publication is sufficient to classify the JobPosting as OPEN.
2. A JobPosting may be classified as CLOSED only when all known publications are reliably confirmed CLOSED.
3. UNAVAILABLE publications do not provide reliable evidence of closure.
4. Insufficient or conflicting information results in UNKNOWN unless reliable OPEN evidence is available.

The aggregated status is stored in the JobPosting Aggregate as a derived or materialized state to support efficient searching and filtering.

The Application layer coordinates status recalculation.

The stored status is not an independent source of truth; publication records remain the underlying evidence.

Updates across independent aggregates may use eventual consistency.

The exact reliability criteria and technical recalculation mechanism remain to be defined.

## 8. Association Correction, Merge and Unmerge

These operations are coordinated through separate Application Layer use cases.

### Association Correction

The application must support correcting an incorrect association between an ExternalJobPublication and a JobPosting.

A publication may be reassigned to another JobPosting while preserving its identity and history.

The statuses of both affected JobPostings must be recalculated.

### Merge

Merge consolidates two JobPostings that represent the same real-world job opportunity.

The operation must:

- select a canonical JobPosting;
- retain the identity of the merged JobPosting;
- mark the merged JobPosting with the planned `MERGED` status;
- record the merge relationship and canonical JobPosting reference;
- reassign associated ExternalJobPublications to the canonical JobPosting;
- preserve sufficient history to support correction.

`MERGED` is a planned extension and is not part of the currently implemented JobPostingStatus values.

A merged JobPosting must not be physically deleted immediately.

References to a merged JobPosting must be resolvable to its canonical JobPosting.

### Unmerge

Unmerge reverses an incorrect merge.

The operation must:

- restore the previous separation of JobPostings;
- restore publication associations using recorded merge history;
- preserve the history of both the merge and its reversal;
- recalculate the status of affected JobPostings.

The handling of publications discovered after a merge remains an open design decision.

## 9. Open Design Decisions

The following implementation details are intentionally not decided by this ADR:

- database schema and persistence strategy;
- publication history storage model and retention policy;
- reconciliation algorithms and matching criteria;
- source reliability criteria and confidence thresholds;
- retry and failure handling mechanisms;
- scheduling and processing architecture;
- detailed merge and unmerge history representation;
- handling of publications discovered after a merge.

These decisions should be made when the corresponding implementation requirements become concrete.

## Consequences

### Positive consequences

- Multiple external publications can represent one real-world job opportunity.
- Duplicate JobPostings can be identified and consolidated.
- External source identifiers remain independent of internal domain identifiers.
- Publication availability and job lifecycle status are not conflated.
- Historical publication data supports auditing and correction.
- The model remains independent of external job board APIs and infrastructure.

### Trade-offs

- The model introduces an additional Aggregate Root.
- Reconciliation and status aggregation require coordination across aggregates.
- Eventual consistency may temporarily produce outdated aggregated statuses.
- Merge and Unmerge require explicit history and correction mechanisms.
- Source reliability and deduplication criteria require further investigation.
