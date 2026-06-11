# Website Asset & Design Compliance Scanner - System Architecture

This document outlines the production-grade folder structure, module boundaries, and service architecture for the Website Asset & Design Compliance Scanner.

## 1. Folder Structure

The project is organized to separate the frontend (Next.js App Router), the orchestration layer (Services), and the heavy-lifting analysis engine (Core).

```text
website-copilance-scanner/
├── prisma/                         # Database Schema & Migrations
│   ├── schema.prisma               # Main data model
│   └── migrations/                 # SQL migration history
├── public/                         # Static assets (logos, default icons)
├── src/
│   ├── app/                        # Next.js App Router (Routing & UI)
│   │   ├── (auth)/                 # Authentication group (Login, Register)
│   │   ├── (dashboard)/            # Main app group (Projects, Scans, Reports)
│   │   │   ├── projects/           # Project management views
│   │   │   └── scans/[id]/         # Detailed scan reports and analytics
│   │   └── api/                    # API Route Handlers (Orchestration endpoints)
│   │       ├── projects/
│   │       └── scans/              # Triggers and status polling
│   ├── components/                 # UI Component Library (Atomic Design)
│   │   ├── ui/                     # Base components (Buttons, Inputs, Cards)
│   │   ├── shared/                  # Common components (Navbar, Sidebar)
│   │   └── features/                # Business-specific UI (RiskChart, AssetList)
│   ├── core/                       # The "Brain" - Framework-agnostic logic
│   │   ├── scanner/                # Playwright-based extraction engine
│   │   │   ├── crawler.ts          # URL discovery and navigation logic
│   │   │   ├── extractor.ts        # DOM and Network request interception
│   │   │   └── capture.ts          # Screenshot and element-snapshot logic
│   │   ├── analyzer/               # Asset validation logic
│   │   │   ├── font-analyzer.ts    # Commercial vs. Free font lookup
│   │   │   ├── a11y-analyzer.ts    # Axe-core integration
│   │   │   ├── design-analyzer.ts   # CSS drift and token validation
│   │   │   └── seo-analyzer.ts     # Meta and Header analysis
│   │   └── scoring/                # Risk calculation algorithms
│   │       └── risk-engine.ts       # Weighted scoring logic
│   ├── services/                   # Orchestration Layer (Bridges Core & App)
│   │   ├── scan.service.ts          # Manages the lifecycle of a scan
│   │   ├── project.service.ts       # Project CRUD and settings
│   │   └── report.service.ts        # PDF generation and data aggregation
│   ├── lib/                        # Shared infrastructure utilities
│   │   ├── prisma.ts                # Singleton Prisma Client
│   │   ├── storage.ts               # Cloud storage (S3/Blob) for screenshots
│   │   └── logger.ts                # Structured logging for scan errors
│   └── types/                      # Global TypeScript definitions
│       ├── domain.ts                # Business entities (Project, Asset)
│       └── api.ts                   # Request/Response types
├── tests/                          # Testing Suite
│   ├── e2e/                        # Playwright end-to-end tests
│   └── unit/                        # Core logic tests (Jest/Vitest)
├── .env                            # Environment variables
├── next.config.js                  # Next.js configuration
├── playwright.config.ts            # Playwright browser settings
├── tsconfig.json                   # TypeScript configuration
└── package.json
```

---

## 2. Module Boundaries

To ensure maintainability and scalability, the following strict boundaries are enforced:

### UI $\rightarrow$ Service Boundary
- **Rule**: Components and `app/` routes **must never** call the `core/` modules directly.
- **Flow**: `Component` $\rightarrow$ `API Route` $\rightarrow$ `Service` $\rightarrow$ `Core`.
- **Reason**: This decouples the user interface from the implementation details of the scanner, allowing the scanner to be moved to a separate background worker (e.g., BullMQ/Redis) without affecting the UI.

### Core $\rightarrow$ Infrastructure Boundary
- **Rule**: `core/analyzer` and `core/scoring` must be "pure" logic modules. They should accept data as input and return analysis as output without performing direct DB or Network I/O.
- **Flow**: `Service` fetches data via `Prisma` $\rightarrow$ Passes data to `Core` $\rightarrow$ `Core` returns Analysis $\rightarrow$ `Service` saves Analysis to DB.
- **Reason**: This makes the analysis logic highly testable via unit tests and independent of the database schema.

### Scanner $\rightarrow$ Analyzer Boundary
- **Rule**: The `scanner` is responsible only for **extraction** (What is on the page?). The `analyzer` is responsible for **judgment** (Is this a violation?).
- **Reason**: This allows the system to update compliance rules or font databases without needing to re-crawl the target website.

---

## 3. Service Architecture

The system implements an **Asynchronous Pipeline** to handle the time-intensive nature of website scanning.

### Orchestration Workflow:
1. **Request Phase**: The User triggers a scan via `POST /api/scans/trigger`.
2. **Init Phase**: `ScanService` creates a `Scan` record in PostgreSQL with status `PENDING` and returns a `scanId` to the UI.
3. **Execution Phase (The Pipeline)**:
   - **Crawler**: `core/scanner/crawler` navigates the site and identifies all internal pages.
   - **Extraction**: `core/scanner/extractor` pulls CSS, Images, and Fonts using Playwright network interception.
   - **Capture**: `core/scanner/capture` takes screenshots of problematic elements.
4. **Analysis Phase**:
   - `ScanService` passes the raw extracted data to the `core/analyzer` modules in parallel.
   - Each analyzer returns a set of `Findings`.
5. **Finalization Phase**:
   - `core/scoring/risk-engine` calculates the final score based on the weighted findings.
   - `ScanService` updates the `Scan` status to `COMPLETED` and persists all results.
6. **Notification Phase**: The UI (via polling or WebSockets) detects the `COMPLETED` status and renders the final report.
