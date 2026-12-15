# Resumify — Professional Resume & CV Studio

> **Your Career. Your Story. Your Format.**  
> **Build a professional, ATS-ready resume or CV in minutes — 7 recruiter-tested templates, embedded typography, direct selectable-text vector PDF downloads, zero sign-up, zero tracking.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Stars](https://img.shields.io/github/stars/Afif718/Resumify?style=social)
![Forks](https://img.shields.io/github/forks/Afif718/Resumify?style=social)

> **Build a polished workflow right in your browser.**

### [Try the Live Demo →](https://resumify-by-afif.netlify.app/)
*No installation. No account. Everything runs 100% privately in your browser.*

---

## Why Resumify?

Most resume builders lock PDF downloads behind paywalls, require accounts, or export flat image-based PDFs that break Applicant Tracking Systems (ATS). **Resumify does none of that.**

Everything runs locally in your browser with automatic `localStorage` persistence. Clicking **Download PDF** directly downloads a crisp, selectable-text vector PDF with consistent multi-page margins—without opening a browser print dialog.

---

## Key Features

- **7 ATS-Friendly Templates** — from modern full-bleed sidebar layouts to Overleaf-inspired Jake's Classic and Harvard Executive single-column formats
- **Direct Vector PDF Download** — powered by `@react-pdf/renderer` with selectable text, clickable links, and clean multi-page margins
- **Locally Bundled Executive Fonts** — Inter, EB Garamond, Lato, Source Sans 3, and Roboto bundled locally so the preview and PDF match offline and online
- **Multi-Page Support & Live Zoom** — automatic page-break indicators, `Fit` / zoom controls, and US Letter or A4 formatting
- **100% Privacy-First** — auto-saved locally in `localStorage` with zero backend, zero accounts, and zero telemetry
- **JSON Import & Export** — portable resume backups with schema normalization and prototype-safe validation
- **One-Click Sample Resume** — populate realistic data instantly to preview templates and test PDFs
- **Mobile & Desktop Responsive** — seamless Editor / Live Preview switcher on mobile and side-by-side workspace on desktop

---

## Available Templates

| # | Template | Style | Best For |
|---|---|---|---|
| 1 | **Executive Navy Sidebar** | Full-bleed dark sidebar, timeline rail | Business, Product, Management, Sales |
| 2 | **Forest Banner Sidebar** | Full-bleed sidebar, tinted section banners | Marketing, Operations, Modern Professionals |
| 3 | **Jake's Tech Classic** | Single-column, crisp horizontal rules | Software Engineers, Data Scientists, Tech |
| 4 | **Harvard Classic** | Single-column serif (`EB Garamond`) | Consulting, Finance, Legal, Leadership |
| 5 | **Executive Minimal** | Single-column sans-serif (`Inter`) | General Corporate, Startups, Product |
| 6 | **Corporate Standard** | Centered header, formal single-column | Enterprise & Traditional Roles |
| 7 | **Modern Editorial** | Single-column left-rail progression | Senior ICs, Career Progression |

> All templates preserve your entered data when switching and export as true selectable-text vector PDFs.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **React 18 + TypeScript** | Fast, type-safe component architecture |
| **Vite** | Instant HMR dev server and code-split production builds |
| **Tailwind CSS + shadcn/ui** | Responsive, accessible UI primitives |
| **@react-pdf/renderer + file-saver** | Client-side vector PDF generation and direct file download |
| **@fontsource** | Self-hosted WOFF/WOFF2 fonts (`Inter`, `EB Garamond`, `Lato`, `Source Sans 3`, `Roboto`) |
| **Lucide React** | Crisp UI icons |

---

## Project Structure

```text
Resumify/
├── public/                    # robots.txt, sitemap.xml, static assets
├── src/
│   ├── components/
│   │   ├── form/              # Resume editor panels & section forms
│   │   ├── layout/            # Sticky navigation header
│   │   ├── preview/           # Responsive zoomed preview + 7 HTML templates
│   │   └── ui/                # shadcn/ui components
│   ├── contexts/              # ResumeContext with localStorage auto-save
│   ├── hooks/                 # Custom hooks (document meta, mobile, toast)
│   ├── pages/                 # Index (landing), ResumeMaker (builder), About, NotFound
│   ├── pdf/                   # @react-pdf/renderer document, fonts, icons, exporter
│   ├── types/                 # ResumeData schema & template configurations
│   └── utils/                 # Date formatting, URL validation, JSON import/export, sample data
├── index.html                 # SEO meta tags, OpenGraph, JSON-LD structured data
├── tailwind.config.ts
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

```bash
# 1. Clone the repository
git clone https://github.com/Afif718/Resumify.git
cd Resumify

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

### Build & Verify

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run preview
```

---

## Quick Start

1. Open `/resume-maker`.
2. Browse all **7 layouts** immediately in the **Templates** tab (or click **Sample** in the preview toolbar).
3. Switch fonts and color themes under **Design**, and set US Letter / A4 or reorder sections under **Page & Order**.
4. Click **Download PDF** to save `<Your_Name>_Resume.pdf` directly to your Downloads folder.

---

## Privacy & Security

- **Zero backend / zero tracking:** Personal details, uploaded profile images (validated PNG/JPG/WEBP up to 2 MB), and resume drafts remain strictly in your browser.
- **Sanitized imports & URLs:** Imported JSON backups are size-limited and stripped of unsafe keys, and external URLs are validated against `http:` / `https:` / `mailto:` before rendering.

---

## Contributing

Contributions are welcome! Feel free to fork the repository, open an issue to discuss a new template or feature, and submit a Pull Request.

---

## License

Licensed under the [MIT License](LICENSE).

## Author

**M. H. A. Afif** — IT Professional  
- Website: [M. H. A. Afif's Portfolio | SystemSage](https://afif.systemsage.tech/)
- GitHub: [@Afif718](https://github.com/Afif718)
- LinkedIn: [M. H. A. Afif](https://www.linkedin.com/in/mha-afif/)
