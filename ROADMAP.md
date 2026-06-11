# Implementation Roadmap: Website Asset & Design Compliance Scanner

This document breaks down the development process into four distinct phases, moving from a basic viable product (MVP) to an enterprise-grade compliance platform.

---

## Phase 1: The Foundation (MVP)
**Goal**: Establish the end-to-end pipeline from URL submission to a basic list of assets and accessibility violations.

### Deliverables
- Fully configured project environment (Next.js, Prisma, PostgreSQL).
- A "Trigger Scan" dashboard.
- A basic Playwright crawler that extracts images and links.
- Integration of `axe-core` for basic accessibility auditing.
- Basic scan status polling in the UI.

### Files Involved
- `prisma/schema.prisma`
- `src/lib/prisma.ts`
- `src/core/scanner/crawler.ts`, `src/core/scanner/extractor.ts`
- `src/core/analyzer/a11y-analyzer.ts`
- `src/services/scan.service.ts`, `src/services/project.service.ts`
- `src/app/api/scans/trigger/route.ts`, `src/app/api/scans/[id]/status/route.ts`
- `src/app/(dashboard)/projects/page.tsx`, `src/app/(dashboard)/scans/[id]/page.tsx`

### Acceptance Criteria
- [ ] User can create a project and trigger a scan via a URL.
- [ ] System correctly identifies all images and links on the landing page.
- [ ] Axe-core findings are saved to the database and displayed in the UI.
- [ ] Scan status transitions from `PENDING` $\rightarrow$ `CRAWLING` $\rightarrow$ `COMPLETED`.

### Dependencies
- Database connection established.
- Playwright browser binaries installed.

---

## Phase 2: The Compliance Engine
**Goal**: Move beyond generic a11y checks to specific legal and design compliance auditing.

### Deliverables
- Computed style analysis for font detection.
- A lookup system for commercial vs. open-source fonts.
- The risk scoring algorithm.
- a "Violation $\rightarrow$ Recommendation" mapping system.
- Project-level asset management views.

### Files Involved
- `src/core/scanner/extractor.ts` (updated for computed styles)
- `src/core/analyzer/font-analyzer.ts`
- `src/core/scoring/risk-engine.ts`
- `src/types/domain.ts` (added finding categories)
- `src/services/report.service.ts`
- `src/app/(dashboard)/scans/[id]/report.tsx`

### Acceptance Criteria
- [ ] System detects the actual font-family rendered (not just the CSS declaration).
- [ ] Commercial fonts are flagged as "High Risk" based on the lookup table.
- [ ] A final numerical Risk Score is generated and persisted.
- [ ] Every finding is paired with a readable remediation recommendation.

### Dependencies
- Phase 1 (Baseline crawler and database).

---

## Phase 3: Visual & Design Audit
**Goal**: Provide visual evidence for violations and expand auditing to design consistency and SEO.

### Deliverables
- Element-level screenshot capture for a11y and design violations.
- Cloud storage integration for screenshots (S3/Blob).
- CSS "Drift" analyzer (detecting inconsistent color/spacing usage).
- SEO audit module (meta tags, header hierarchy).
- PDF Report export functionality.

### Files Involved
- `src/core/scanner/capture.ts`
- `src/lib/storage.ts`
- `src/core/analyzer/design-analyzer.ts`
- `src/core/analyzer/seo-analyzer.ts`
- `src/services/report.service.ts` (PDF generation logic)
- `src/app/api/reports/[id]/export/route.ts`

### Acceptance Criteria
- [ ] Each finding in the report has a corresponding screenshot of the element.
- [ ] System flags when multiple similar but different hex codes are used for the same purpose.
- [ ] SEO report identifies missing H1 tags or duplicate meta descriptions.
- [ ] User can download a professional PDF summary of the scan.

### Dependencies
- Phase 2 (Finding and Scoring logic).
- Cloud storage credentials.

---

## Phase 4: Scaling & Enterprise
**Goal**: Transform the tool from a single-user scanner to a multi-tenant enterprise platform.

### Deliverables
- Background job queue implementation (e.g., BullMQ) for high-volume scanning.
- Scheduled scanning (Cron jobs) with email/webhook alerts.
- "Comparison Mode" (Diffing two scans of the same project over time).
- Role-Based Access Control (RBAC) for Team/Admin/Viewer roles.
- Multi-domain project grouping.

### Files Involved
- `src/lib/queue.ts` (new)
- `src/services/scan.service.ts` (updated for async job handling)
- `src/app/(auth)/...` (expanded authentication/roles)
- `src/app/(dashboard)/projects/[id]/comparison/page.tsx`
- `prisma/schema.prisma` (added UserRoles and Organization entities)

### Acceptance Criteria
- [ ] Scans are processed in the background without blocking the API response.
- [ ] Users can schedule a weekly scan and receive a notification if the risk score increases.
- [ ] Comparison view clearly shows "Fixed" and "New" violations between two scan dates.
- [ ] Admin can invite users to a project with specific permissions.

### Dependencies
- Phase 3 (All analyzers and reporting complete).
- Redis installation for the job queue.
