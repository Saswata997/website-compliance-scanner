# Website Asset & Design Compliance Scanner - Architectural Blueprint

This is a comprehensive architectural blueprint for the **Website Asset & Design Compliance Scanner**. Designed to be modular, scalable, and focused on the "Audit-to-Remediation" pipeline.

---

# 1. Product Requirements Document (PRD)

## Vision
To provide a "Legal and Design Lighthouse" for enterprises, ensuring that every asset on a live website is licensed, accessible, and consistent with the brand's design system.

## Target Audience
- **Compliance/Legal Officers**: To prevent copyright lawsuits over unlicensed fonts and images.
- **UX/UI Designers**: To ensure design tokens (colors, spacing, typography) are implemented correctly.
- **Frontend Developers**: To resolve accessibility (a11y) and SEO violations.
- **Product Managers**: To oversee the overall health and risk score of the digital property.

## Core Value Proposition
Automating the manual process of auditing a website's assets, shifting compliance from a "periodic manual check" to a "continuous automated guardrail."

## Success Metrics
- **False Positive Rate**: Percentage of flagged assets that are actually licensed.
- **Time-to-Report**: Duration from URL submission to final risk score.
- **Compliance Lift**: Reduction in the number of high-risk violations over time for a specific project.

---

# 2. User Stories

| ID | User Role | Requirement | Goal/Benefit |
| :--- | :--- | :--- | :--- |
| US1 | Compliance Officer | I want to enter a URL and see a list of all fonts used. | To verify we have the appropriate licenses for commercial typefaces. |
| US2 | UX Designer | I want to see screenshots of accessibility violations. | To visualize exactly where the contrast or sizing issue occurs. |
| US3 | Legal Team | I want a consolidated "Risk Score" for the site. | To prioritize which websites need immediate remediation. |
| US4 | Developer | I want specific recommendations for each detected issue. | To fix violations quickly without manually researching the solution. |
| US5 | Admin | I want to group multiple URLs into a "Project." | To track compliance across different subdomains or regional sites. |

---

# 3. Functional Requirements

## 3.1 Scanning & Extraction
- **Deep Crawling**: The system must crawl the provided URL and its linked internal pages (configurable depth).
- **Asset Inventory**: Extract all CSS files, images (SVG, PNG, JPG, WebP), and embedded fonts (WOFF, WOFF2, TTF).
- **DOM Analysis**: Analyze the Computed Styles of elements to identify the actual fonts being rendered.
- **Visual Capture**: Capture full-page and element-level screenshots for every detected violation.

## 3.2 Compliance & Analysis
- **Font Analysis**: Cross-reference detected fonts against a database of known commercial vs. open-source fonts.
- **Image/Icon Audit**: Analyze image metadata and source URLs to identify stock photo watermarks or unlicensed libraries.
- **Accessibility Audit**: Run an automated a11y check (e.g., via axe-core integration) for WCAG 2.1 compliance.
- **Design Consistency**: Detect "CSS drift" (e.g., identifying 15 different shades of the same brand blue).
- **SEO & Technical Audit**: Scan for missing meta tags, broken links, and improper header hierarchies.

## 3.3 Reporting & Scoring
- **Risk Scoring Algorithm**: Calculate a weighted score based on the severity of findings (Legal $\rightarrow$ Accessibility $\rightarrow$ Design $\rightarrow$ SEO).
- **Automated Recommendations**: Provide a mapping of "Violation $\rightarrow$ Suggested Fix."
- **Report Generation**: Generate a detailed dashboard view and a downloadable PDF summary.

---

# 4. Non-Functional Requirements

- **Performance**: Initial scan of a 10-page site should complete within 3 minutes.
- **Scalability**: The system must handle multiple concurrent scans using a queue-based architecture to prevent server timeouts.
- **Accuracy**: The asset detection must distinguish between "requested" assets and "actually rendered" assets.
- **Security**: The scanner must operate in a sandbox to prevent SSRF (Server Side Request Forgery) attacks when visiting user-provided URLs.
- **Reliability**: The system should handle "flaky" websites (slow load times, timeouts) using robust retry logic in Playwright.

---

# 5. System Architecture

## High-Level Workflow
`User` $\rightarrow$ `Next.js Frontend` $\rightarrow$ `API Layer` $\rightarrow$ `Scan Queue` $\rightarrow$ `Playwright Worker` $\rightarrow$ `Analysis Engine` $\rightarrow$ `PostgreSQL` $\rightarrow$ `Report Dashboard`

## Component Breakdown
1. **Frontend (Next.js/TypeScript)**: 
   - A dashboard for managing projects, triggering scans, and visualizing reports.
   - Uses Server Components for fast loading of historical scan data.
2. **Orchestration Layer (Next.js API/Prisma)**: 
   - Manages the state of a scan (`Pending` $\rightarrow$ `Crawling` $\rightarrow$ `Analyzing` $\rightarrow$ `Completed`).
3. **Scan Worker (Playwright)**: 
   - A headless browser environment that navigates the site, intercepts network requests to find assets, and executes JS for accessibility audits.
4. **Analysis Engine**: 
   - A series of specialized modules (FontAnalyzer, A11yAnalyzer, DesignAnalyzer) that process the raw data collected by Playwright.
5. **Data Store (PostgreSQL)**: 
   - Stores project metadata, scan results, and a historical log of compliance over time.

---

# 6. Database Schema (Prisma-based)

## Entities
- **User**: Account management and authentication.
- **Project**: A collection of URLs (e.g., "Company Main Site").
- **Scan**: An individual scan execution instance linked to a project.
- **Asset**: A record of a specific file found (URL, type, hash, source).
- **Finding**: A specific violation (e.g., "Contrast too low" or "Unlicensed Font").
- **Category**: Grouping for findings (Legal, A11y, SEO, Design).
- **Screenshot**: Reference to stored images of violations.

## Relationships
- `User` $\rightarrow$ `Project` (One-to-Many)
- `Project` $\rightarrow$ `Scan` (One-to-Many)
- `Scan` $\rightarrow$ `Finding` (One-to-Many)
- `Finding` $\rightarrow$ `Asset` (Many-to-One)
- `Finding` $\rightarrow$ `Screenshot` (One-to-Many)

---

# 7. API Design

## Scan Management
- `POST /api/projects`: Create a new project.
- `POST /api/scans/trigger`: Start a scan for a specific URL within a project.
- `GET /api/scans/[id]/status`: Poll for the current progress of a scan.
- `GET /api/scans/[id]/report`: Retrieve the final analyzed results.

## Asset & Compliance
- `GET /api/projects/[id]/assets`: List all detected assets across all scans.
- `GET /api/reports/[id]/export`: Trigger a PDF generation of the compliance report.

## Project Administration
- `PATCH /api/projects/[id]`: Update project settings (e.g., crawl depth, ignored domains).
- `DELETE /api/scans/[id]`: Remove a historical scan record.

---

# 8. Development Roadmap

## Phase 1: The Foundation (MVP)
- Setup Next.js, Prisma, and PostgreSQL.
- Implement basic Playwright crawler to extract all `<img>` and `<link>` tags.
- Build a basic dashboard to trigger a scan and view a raw list of assets.
- Integrate a basic a11y check using `axe-core`.

## Phase 2: The Compliance Engine
- Implement the Font Detection logic ( analyzing computed styles).
- Build the "Commercial Asset Database" (a lookup table of licensed vs. free assets).
- Develop the Risk Scoring algorithm.
- Create the "Finding $\rightarrow$ Recommendation" mapping system.

## Phase 3: Visual & Design Audit
- Implement element-level screenshot capture for findings.
- Build the "Design Consistency" analyzer (detecting CSS variable/color drift).
- Add SEO auditing (Meta tags, Header structure).
- Implement PDF report generation.

## Phase 4: Scaling & Enterprise
- Implement a robust queue system (e.g., BullMQ) for handling massive sites.
- Add "Scheduled Scanning" to alert users when a new unlicensed asset is deployed.
- Implement "Comparison Mode" to see if a new scan improved the risk score vs. the previous one.
- Add multi-user team collaboration and role-based access control (RBAC).
