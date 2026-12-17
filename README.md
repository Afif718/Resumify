# Resumify — Professional Resume & CV Studio

> **Your Career. Your Story. Your Format.**  
> **A completely free resume maker and privacy-first ATS CV studio with direct selectable-text vector PDF downloads—built with React, TypeScript, Vite, Tailwind CSS, and `@react-pdf/renderer`.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-blue.svg)](LICENSE)
[![Stars](https://img.shields.io/github/stars/Afif718/Resumify?style=social)](https://github.com/Afif718/Resumify/stargazers)
[![Forks](https://img.shields.io/github/forks/Afif718/Resumify?style=social)](https://github.com/Afif718/Resumify/network/members)

### [Launch the Live Resume Studio →](https://resumify-by-afif.netlify.app/)
*No sign-up. No watermarks. No paywalls. Your resume stays 100% private in your browser.*

---

## Table of Contents

- [Why Resumify?](#why-resumify)
- [Resumify vs. Typical Online Resume Builders](#resumify-vs-typical-online-resume-builders)
- [Key Features](#key-features)
- [Studio Workflow & UX](#studio-workflow--ux)
- [7 ATS-Friendly Resume & CV Templates](#7-ats-friendly-resume--cv-templates)
- [Vector PDF Engine & Self-Hosted Typography](#vector-pdf-engine--self-hosted-typography)
- [Performance & Web Vitals Architecture](#performance--web-vitals-architecture)
- [Privacy & Security](#privacy--security)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started (Local Development)](#getting-started-local-development)
- [Deployment Notes](#deployment-notes)
- [Frequently Asked Questions (FAQ)](#frequently-asked-questions-faq)
- [Contributing](#contributing)
- [License & Author](#license--author)

---

## Why Resumify?

Many online CV and resume makers lock PDF exports behind subscriptions, require account creation, or rely on browser print screenshots (`html2canvas` / rasterized images) that break **Applicant Tracking Systems (ATS)** such as Workday, Greenhouse, Lever, and Taleo.

**Resumify is a completely free resume maker engineered to eliminate those barriers:**
- Generates **true selectable-text vector PDFs** directly in your browser using `@react-pdf/renderer` and `file-saver`—with clickable URLs, crisp typography, and zero print-dialog popups.
- Enforces **consistent top and bottom margins** across multi-page resumes so sections never clip awkwardly at page boundaries.
- Stores drafts strictly inside your browser's `localStorage` with portable **JSON import and export** for effortless version control across job applications.

---

## Resumify vs. Typical Online Resume Builders

| Capability | Resumify | Typical Free/Freemium Builders |
|---|---|---|
| **PDF Output Type** | **True Selectable-Text Vector PDF** | Often rasterized image PDFs or print-dialog only |
| **Account / Sign-Up** | **None required** | Mandatory email sign-up before download |
| **Existing Resume Import** | **Local Zero-AI Upload (`.pdf`, `.txt`, `.md`, `.json`)** | Manual re-typing or cloud AI upload |
| **Paywalls & Watermarks** | **100% Free (PolyForm Noncommercial 1.0.0)** | Blurred previews or paid "Export PDF" gates |
| **ATS Parsing Safety** | Selectable text layers & classic single-column layouts | Table-heavy or flattened PDFs that scramble parsers |
| **Privacy & Data Storage** | **100% Client-Side (`localStorage` + JSON)** | Uploaded to external servers & third-party trackers |
| **Template Switching** | **Preserves all entered content** | Often forces re-entry or charges per template |
| **Page Size Formats** | **US Letter (`8.5" x 11"`) & A4 (`210mm x 297mm`)** | Frequently US-only or paid toggle |

---

## Key Features

- **7 Recruiter-Tested Resume & CV Templates** — Includes modern full-bleed sidebar layouts (`Executive Navy Sidebar`, `Forest Banner Sidebar`) and classic ATS single-column templates (`Jake's Tech Classic`, `Harvard Classic`, `Executive Minimal`, `Corporate Standard`, `Modern Editorial`).
- **Upload Existing Resume (Zero AI, 100% Local)** — Already have a resume? Upload a `.pdf`, `.txt`, `.md`, or `.json` file (up to 10 MB) from the home page or studio toolbar. Resumify extracts contact details, summary, experience, education, projects, skills, and extra sections locally via `pdfjs-dist` and shows a **Review Extracted Resume** summary before applying—with zero external API calls.
- **Direct Vector PDF Export** — Click **Download PDF** once to download `<Your_Name>_Resume.pdf` straight to your device with crisp vector graphics, clickable portfolio/LinkedIn/GitHub links, and selectable text.
- **Intuitive 4-Tab Studio Interface** — Organized into **Templates (7)**, **Content**, **Design**, and **Page & Order** tabs for fast navigation without hidden menus.
- **Default Sample Preview & Onboarding** — Opening `/resume-maker` with an empty draft previews a realistic sample resume (`Sample preview` badge + 10-second high-contrast informational notice) so you can inspect every layout immediately while editor fields stay clean until you start typing.
- **Self-Hosted Executive Fonts (`@fontsource`)** — Bundles `Inter`, `EB Garamond`, `Lato`, `Source Sans 3`, and `Roboto` locally so screen previews and exported PDFs match without relying on external CDNs.
- **US Letter & A4 + Reliable Multi-Page Flow** — Automatic page-count tracking, visual page-break markers in Live Preview, anti-orphan heading/item pagination, and collision-free margins across every page.
- **Responsive Mobile & Desktop Workspace** — Side-by-side Studio + Live Preview on desktop (`lg:12`-column grid) and a clean **Editor / Preview** switcher on mobile, with stable `ResizeObserver` zoom scaling down to `320px` viewports.
- **Deep-Link Template URLs** — Link directly to any layout from the home showcase via `/resume-maker?template=<template-id>`.
- **Portable JSON Backup & Restore** — Export clean JSON snapshots (`Export`) and restore them anytime via **Upload Resume** with schema normalization and validation.

---

## Studio Workflow & UX

1. **Upload or Start Blank** — Start directly from the landing page by clicking **Upload Existing Resume** (or drag and drop a `.pdf`, `.txt`, `.md`, or `.json` file into the **Quick Start** banner in **Content**), load sample data in one click, or begin typing immediately.
2. **Templates (`Templates 7`)** — Preview thumbnails and switch layouts anytime without losing your entered data. Clicking the active-template pill in the **Live Preview** header jumps straight back to **Templates**.
3. **Content** — Split into four clear sub-tabs: **Personal** (contact details, links, optional portrait upload, summary), **Work & Projects**, **Education & Skills** (simple tags or grouped categories), and **Extra Sections** (certifications, languages, awards, publications, or custom blocks).
4. **Design** — Pick curated color palettes or custom hex colors (Primary, Secondary, Accent, Text, Background), font family, and typography scale (`small` / `medium` / `large`).
5. **Page & Order** — Toggle between **US Letter** and **A4**, show/hide sections, and reorder resume sections.
6. **Live Preview & Toolbar** — Includes an **`Auto-saved`** badge, `Fit` / `+` / `-` zoom controls, page counter, **Sample**, **Reset** (with confirmation dialog), **Upload Resume**, **Export**, and **Download PDF**.

---

## 7 ATS-Friendly Resume & CV Templates

| # | Template Name | URL Deep-Link ID | Style | Paired Font | Recommended For |
|---|---|---|---|---|---|
| 1 | **Executive Navy Sidebar** | `tech-sidebar` | Full-bleed dark navy sidebar + career timeline rail | `Inter` | Product Management, Business, Sales, Leadership |
| 2 | **Forest Banner Sidebar** | `creative-modern` | Full-bleed forest sidebar + framed portrait + tinted section banners | `Lato` | Marketing, Operations, Customer Success, Design |
| 3 | **Jake's Tech Classic** | `jake-classic` | Classic single-column with horizontal rules | `EB Garamond` | Software Engineering, Data Science, DevOps, IT |
| 4 | **Harvard Classic** | `harvard-executive` | Traditional single-column serif layout | `EB Garamond` | Finance, Consulting, Legal, Academia, Executive |
| 5 | **Executive Minimal** | `modern-minimal` | Clean single-column left-aligned sans-serif | `Inter` | Startups, General Corporate, Engineering Managers |
| 6 | **Corporate Standard** | `business-professional` | Formal centered header, balanced single column | `Source Sans 3` | Enterprise, Banking, Operations, Analyst Roles |
| 7 | **Modern Editorial** | `elegant-timeline` | Single-column with subtle timeline rail progression | `Lato` | Senior ICs, Consultants, Multi-Role Progression |

> **Deep-link example:** Open `/resume-maker?template=harvard-executive` to pre-select **Harvard Classic** and its paired `EB Garamond` typography automatically.

---

## Vector PDF Engine & Self-Hosted Typography

Resumify separates preview styling from vector PDF generation so both outputs stay fast, reliable, and ATS-parseable:

- **Client-Side PDF Generation (`src/pdf/`)**: Built with `@react-pdf/renderer` (`ResumePDFDocument.tsx`, `pdfFonts.ts`, `pdfIcons.tsx`, `pdfExport.ts`). Loaded dynamically on click so the main bundle stays lean until PDF export is requested.
- **Bundled WOFF/WOFF2 Fonts**: All five typography families (`Inter`, `EB Garamond`, `Lato`, `Source Sans 3`, `Roboto`) are packaged locally via `@fontsource/*` packages, ensuring consistent metrics between browser preview and PDF output.
- **Collision-Free Wrapping & Hyphenation**: Left title/institution/degree rows constrain flex width (`minWidth: 0`) against right-aligned dates, sidebar contact fields wrap safely, and a custom hyphenation callback breaks only long unbroken URLs/emails/slash-lists (`> 18` chars) while keeping normal prose words intact.
- **Clean Multi-Page Flow**: Full-bleed sidebars preserve a fixed background band across pages, starter units pair each section heading with its first header/bullet to prevent orphaned headings, and trailing section margins collapse automatically so 1-page resumes never emit empty trailing pages.

---

## Performance & Web Vitals Architecture

Resumify is tuned for fast **First Contentful Paint (FCP)** and responsive **Interaction to Next Paint (INP)**:

- **Route-Level Code Splitting (`src/App.tsx`)**: Lazy-loads `/resume-maker` (`ResumeMaker`), `/about` (`About`), and fallback routes via `React.lazy` and `Suspense`, keeping the landing page (`/`) bundle lightweight.
- **Render-Critical Font Subsetting (`src/main.tsx` & `src/utils/studioFonts.ts`)**: Loads only Latin `Inter` (`400`, `600`, `700`) up front for rapid landing-page paint and streams remaining studio font families asynchronously when opening `/resume-maker`.
- **Non-Blocking Editing (`src/contexts/ResumeContext.tsx` & `src/components/preview/ResumePreview.tsx`)**:
  - Debounces `localStorage` JSON serialization (`350 ms`) with `pagehide` / `visibilitychange` flush so typing or holding keys never blocks input frames—even with a 2 MB Base64 profile photo.
  - Defers template preview updates via `React.useDeferredValue` + `React.memo`.
  - Observes the non-scrolling outer preview wrapper and keeps `ResizeObserver` dependencies independent of text state to prevent resize jitter or forced synchronous reflows on mobile and desktop.
  - Yields an animation frame before loading/running PDF export so the **Downloading...** button state paints immediately.

---

## Privacy & Security

- **100% Local Processing**: No accounts, no backend database, no third-party tracking scripts. All resume edits and `localStorage` (`resumify_resume_data_v1`) drafts stay strictly in the user's browser.
- **Validated Uploads & Backups**: Profile photos validate MIME type (`image/png`, `image/jpeg`, `image/webp`) and file size (`<= 2 MB`). Uploaded resumes (`.pdf`, `.txt`, `.md`, `.json`, `<= 10 MB`) are parsed completely offline via `pdfjs-dist` and deterministic heuristics without sending files to any server or AI provider, and JSON backups undergo normalization and sanitization to strip unsafe prototype keys.
- **Safe External Link Handling**: Portfolio, LinkedIn, and GitHub URLs are validated against allowed protocols (`http:`, `https:`, `mailto:`) before rendering links in HTML previews or exported PDFs.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Framework & Language** | React 18, TypeScript 5, React Router DOM 6 |
| **Build Tooling** | Vite 5 (`@vitejs/plugin-react-swc`), ESLint 9, TypeScript compiler |
| **UI & Styling** | Tailwind CSS 3, shadcn/ui, Radix UI primitives (`Accordion`, `AlertDialog`, `Tabs`, `Toast`, etc.), Lucide React |
| **PDF & File Export** | `@react-pdf/renderer`, `file-saver` |
| **Client-Side Resume Parsing** | `pdfjs-dist` (local PDF text/layout extraction without AI) |
| **Typography** | `@fontsource/inter`, `@fontsource/eb-garamond`, `@fontsource/lato`, `@fontsource/source-sans-3`, `@fontsource/roboto` |
| **SEO & Metadata** | OpenGraph tags, Twitter Cards, Schema.org JSON-LD (`SoftwareApplication`), `robots.txt`, `sitemap.xml`, route meta hook |

---

## Project Structure

```text
Resumify/
├── public/
│   ├── robots.txt                     # Search engine crawl directives & sitemap reference
│   ├── sitemap.xml                    # Static sitemap for /, /resume-maker, /about
│   └── placeholder.svg                # Favicon / vector brand mark
├── src/
│   ├── assets/
│   │   └── afif-profile.jpg           # Developer portrait for the About page
│   ├── components/
│   │   ├── form/
│   │   │   ├── ResumeForm.tsx         # 4-tab Studio workspace + Quick Start upload banner
│   │   │   ├── ResumeParseReviewDialog.tsx # Review dialog for locally parsed PDF/TXT/JSON uploads
│   │   │   └── sections/              # PersonalInfo, Summary, Experience, Education,
│   │   │                              # Projects, Skills, CustomSections, TemplateSelector,
│   │   │                              # ColorCustomizer, SectionManager
│   │   ├── layout/
│   │   │   └── Header.tsx             # Sticky app bar navigation
│   │   ├── preview/
│   │   │   ├── ResumePreview.tsx      # Zoomable, multi-page HTML preview stage
│   │   │   └── templates/             # 7 ATS-ready resume templates
│   │   └── ui/                        # Reusable shadcn/ui & Radix UI components
│   ├── contexts/
│   │   └── ResumeContext.tsx          # Reducer state + debounced localStorage persistence
│   ├── hooks/
│   │   ├── useDocumentMeta.ts         # Dynamic per-route title & meta description updates
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── pages/
│   │   ├── Index.tsx                  # SEO landing page (Hero, 7-template gallery, FAQs, Footer)
│   │   ├── ResumeMaker.tsx            # Main Studio workspace & 10s sample preview notice
│   │   ├── About.tsx                  # Developer profile & project overview
│   │   └── NotFound.tsx               # 404 fallback page
│   ├── pdf/
│   │   ├── ResumePDFDocument.tsx      # @react-pdf/renderer layout engine for all 7 templates
│   │   ├── pdfExport.ts               # Client-side PDF blob generation & download helper
│   │   ├── pdfFonts.ts                # Bundled PDF font registration
│   │   └── pdfIcons.tsx               # Crisp vector SVG icons for PDF headers/sidebars
│   ├── types/
│   │   └── resume.ts                  # ResumeData types, TEMPLATE_CONFIGS, defaults
│   ├── utils/
│   │   ├── pdfTextExtractor.ts        # Client-side pdfjs-dist text & line coordinate extraction
│   │   ├── resumeHelpers.ts           # Dates, bullet parsing, URL validation, sample fallback
│   │   ├── resumeImportExport.ts      # JSON export & sanitized import parser
│   │   ├── resumeParser.ts            # Deterministic zero-AI resume parser (PDF/TXT/MD/JSON)
│   │   ├── sampleResume.ts            # Realistic sample developer resume dataset
│   │   └── studioFonts.ts             # Asynchronous Latin studio font loader
│   ├── App.tsx                        # Lazy route router & Toast/Tooltip providers
│   ├── index.css                      # Tailwind base layers & design tokens
│   └── main.tsx                       # App entry point & critical Inter font subsets
├── index.html                         # SEO meta tags, OpenGraph, Twitter Card, JSON-LD
├── package.json
├── tailwind.config.ts
└── vite.config.ts                     # Vite dev server (port 8080) & build config
```

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js 18+** and **npm**

### Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/Afif718/Resumify.git
cd Resumify

# 2. Install dependencies
npm install

# 3. Start the Vite development server (http://localhost:8080)
npm run dev
```

### Typecheck, Lint, Build & Preview

```bash
# Typecheck
npx tsc --noEmit

# Lint
npm run lint

# Production build (outputs to dist/)
npm run build

# Preview production bundle locally (default http://localhost:4173)
npm run preview
```

---

## Deployment Notes

Resumify builds to a pure static bundle in `dist/` with client-side React Router routes (`/`, `/resume-maker`, `/about`).

- **Netlify / Vercel / Cloudflare Pages**: Set build command to `npm run build` and publish directory to `dist`. Ensure SPA fallback rewrites (`/* -> /index.html` status `200`) are enabled so deep links such as `/resume-maker` and `/about` resolve cleanly on direct page loads.
- **Canonical / Sitemap URLs**: If hosting on a custom domain, update the canonical/OpenGraph URLs in `index.html`, `public/robots.txt`, and `public/sitemap.xml` to match your domain.

---

## Frequently Asked Questions (FAQ)

- **Do Resumify PDFs pass Applicant Tracking Systems (ATS)?**  
  Yes. Every PDF uses genuine selectable vector text rather than a flat raster image, allowing ATS parsers to read headings, dates, bullets, and links cleanly. Single-column formats (`Jake's Tech Classic`, `Harvard Classic`, `Executive Minimal`, `Corporate Standard`) offer the broadest parse compatibility.
- **Should I choose US Letter or A4?**  
  Choose **US Letter** for applications in the US and Canada, and **A4** for the UK, Europe, Asia, Australia, and most international applications under **Page & Order**.
- **Can I upload my existing resume without typing everything again?**  
  Yes. Click **Upload Existing Resume** on the home page (or **Upload Resume** inside the Studio) to select a `.pdf`, `.txt`, `.md`, or `.json` file up to 10 MB. Resumify extracts your contact info, summary, experience, education, projects, skills, and custom sections 100% locally without AI and lets you review detected fields before applying them.
- **Can I save multiple tailored resumes?**  
  Yes. Your current workspace auto-saves in `localStorage`, and clicking **Export** downloads a portable `.json` backup you can keep per role and restore anytime via **Upload Resume**.
- **Why does the studio show a sample resume when I first open it?**  
  To let you test all 7 templates, colors, and typography immediately. As soon as you type into **Content**, the sample preview automatically disappears without adding sample entries to your real draft.
- **Is Resumify really a completely free resume maker without watermarks or paywalls?**  
  Yes. You can create, preview, customize, import/export JSON backups, and download unlimited selectable-text vector PDFs completely free without creating an account or paying to unlock templates.

---

## Contributing

Contributions, bug reports, and new ATS-friendly template ideas are welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-improvement`)
3. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` to verify zero errors
4. Open a Pull Request describing your changes clearly

---

## License & Author

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE) (<https://polyformproject.org/licenses/noncommercial/1.0.0>).

> `Required Notice: Copyright M. H. A. Afif (https://afif.systemsage.tech/)`

Permitted for any **noncommercial purpose** (personal use, research, study, hobby projects, educational/charitable/noncommercial organizations). See [LICENSE](LICENSE) for full terms and conditions.

**M. H. A. Afif** — IT Professional  
- [Website](https://afif.systemsage.tech/)
- GitHub: [@Afif718](https://github.com/Afif718)
- LinkedIn: [M. H. A. Afif](https://www.linkedin.com/in/mha-afif/)
