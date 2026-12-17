import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  FileUp,
  Github,
  Layers,
  Loader2,
  Lock,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import { TEMPLATE_CONFIGS, TemplateType } from '../types/resume';
import type { ResumeData } from '../types/resume';

const ResumeParseReviewDialog = lazy(() =>
  import('../components/form/ResumeParseReviewDialog').then((m) => ({
    default: m.ResumeParseReviewDialog,
  }))
);
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useToast } from '../components/ui/use-toast';
import { prefetchStudio } from '../utils/prefetchStudio';
import { isResumeEmpty, normalizeResumeData } from '../utils/resumeHelpers';
import type { ParsedResumeOutcome } from '../utils/resumeParser';

const STORAGE_KEY = 'resumify_resume_data_v1';

function readSavedResumeState(): { data: ResumeData | undefined; nonEmpty: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { data: undefined, nonEmpty: false };
    const normalized = normalizeResumeData(JSON.parse(raw) as Partial<ResumeData>);
    return { data: normalized, nonEmpty: !isResumeEmpty(normalized) };
  } catch {
    return { data: undefined, nonEmpty: false };
  }
}

const LandingTemplateThumb: React.FC<{ id: TemplateType; colors: string[] }> = ({
  id,
  colors,
}) => {
  const primary = colors[0] || '#13314d';
  const secondary = colors[1] || '#64748b';

  if (id === 'tech-sidebar') {
    return (
      <div className="w-full h-28 rounded-md border border-border bg-white overflow-hidden flex shadow-sm">
        <div className="w-[34%] h-full p-2.5 flex flex-col items-center gap-1.5" style={{ backgroundColor: primary }}>
          <div className="w-7 h-7 rounded-full border-2 border-white/90 bg-white/20" />
          <div className="w-full space-y-1 mt-1">
            <div className="h-1 w-3/4 bg-white/80 rounded" />
            <div className="h-0.5 w-full bg-white/40 rounded" />
            <div className="h-0.5 w-4/5 bg-white/40 rounded" />
            <div className="h-1 w-3/4 bg-white/80 rounded mt-1.5" />
            <div className="h-0.5 w-full bg-white/40 rounded" />
          </div>
        </div>
        <div className="flex-1 p-2.5 space-y-1.5">
          <div className="h-2.5 w-2/3 rounded" style={{ backgroundColor: primary }} />
          <div className="h-1 w-1/2 bg-slate-300 rounded" />
          <div className="border-l border-slate-300 pl-2 space-y-1 mt-2">
            <div className="h-1 w-4/5 bg-slate-700 rounded" />
            <div className="h-0.5 w-full bg-slate-200 rounded" />
            <div className="h-1 w-3/4 bg-slate-700 rounded mt-1" />
            <div className="h-0.5 w-full bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'creative-modern') {
    return (
      <div className="w-full h-28 rounded-md border border-border bg-white overflow-hidden flex shadow-sm">
        <div className="w-[34%] h-full flex flex-col" style={{ backgroundColor: primary }}>
          <div className="h-9 w-full flex items-center justify-center" style={{ backgroundColor: secondary }}>
            <div className="w-6 h-6 rounded-sm bg-white/85" />
          </div>
          <div className="p-2 space-y-1">
            <div className="h-1 w-4/5 bg-white/80 rounded" />
            <div className="h-0.5 w-full bg-white/45 rounded" />
            <div className="h-0.5 w-3/4 bg-white/45 rounded" />
          </div>
        </div>
        <div className="flex-1 p-2.5 space-y-1.5">
          <div className="h-2.5 w-1/2 mx-auto bg-slate-800 rounded" />
          <div className="h-2 w-full rounded-sm" style={{ backgroundColor: secondary, opacity: 0.7 }} />
          <div className="h-0.5 w-5/6 bg-slate-300 rounded" />
          <div className="h-0.5 w-4/5 bg-slate-300 rounded" />
          <div className="h-2 w-full rounded-sm mt-1" style={{ backgroundColor: secondary, opacity: 0.7 }} />
          <div className="h-0.5 w-3/4 bg-slate-300 rounded" />
        </div>
      </div>
    );
  }

  const leftAligned = id === 'modern-minimal' || id === 'elegant-timeline';

  return (
    <div className="w-full h-28 rounded-md border border-border bg-white overflow-hidden p-3 space-y-1.5 shadow-sm">
      <div
        className={`h-2.5 w-1/2 rounded ${leftAligned ? '' : 'mx-auto'}`}
        style={{ backgroundColor: primary }}
      />
      <div className={`h-1 w-2/3 bg-slate-300 rounded ${leftAligned ? '' : 'mx-auto'}`} />
      <div className="pt-1.5 space-y-1">
        <div className="h-1 w-1/3 rounded" style={{ backgroundColor: primary }} />
        <div className="h-[1px] w-full bg-slate-300" />
        <div className="h-0.5 w-full bg-slate-200 rounded" />
        <div className="h-0.5 w-5/6 bg-slate-200 rounded" />
        <div className="h-1 w-1/3 rounded mt-1" style={{ backgroundColor: primary }} />
        <div className="h-[1px] w-full bg-slate-300" />
        <div className="h-0.5 w-4/5 bg-slate-200 rounded" />
      </div>
    </div>
  );
};

const Index = () => {
  useDocumentMeta(
    'Resumify — Completely Free Resume Maker & CV Studio',
    "Your Career. Your Story. Your Format. Resumify is a completely free resume maker and CV studio with 7 ATS-friendly templates including Executive Navy Sidebar, Forest Banner Sidebar, Jake's Tech Classic, and Harvard Classic, with direct selectable-text vector PDF downloads."
  );

  const navigate = useNavigate();
  const { toast } = useToast();
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [isParsingUpload, setIsParsingUpload] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState<ParsedResumeOutcome | null>(null);
  const [hasExistingDraft, setHasExistingDraft] = useState(false);

  const handleUploadTrigger = () => {
    prefetchStudio();
    uploadInputRef.current?.click();
  };

  const handleUploadFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || isParsingUpload) return;

    setIsParsingUpload(true);
    try {
      const saved = readSavedResumeState();
      const { parseResumeFile } = await import('../utils/resumeParser');
      const outcome = await parseResumeFile(file, saved.data);

      if (outcome.stats.sourceType === 'json') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeResumeData(outcome.resumeData)));
        navigate('/resume-maker', { state: { fromHomeUpload: true } });
        return;
      }

      setHasExistingDraft(saved.nonEmpty);
      setPendingOutcome(outcome);
    } catch (error) {
      toast({
        title: 'Resume Upload Failed',
        description:
          error instanceof Error
            ? error.message
            : 'Could not read this file. Please try a text-based PDF, TXT, or JSON resume.',
        variant: 'destructive',
      });
    } finally {
      setIsParsingUpload(false);
      if (uploadInputRef.current) {
        uploadInputRef.current.value = '';
      }
    }
  };

  const handleApplyParsedHomeResume = () => {
    if (!pendingOutcome) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(normalizeResumeData(pendingOutcome.resumeData))
      );
    } catch {
      // Ignore storage quota issues and still continue to studio
    }
    setPendingOutcome(null);
    navigate('/resume-maker', { state: { fromHomeUpload: true } });
  };

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => prefetchStudio(), { timeout: 2000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => prefetchStudio(), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const features = [
    {
      icon: Download,
      colorClass: 'bg-blue-500/10 text-blue-600',
      title: 'Direct Selectable-Text Vector PDF',
      description:
        'Downloads straight to your device as a crisp vector PDF—no print dialog, no rasterized image text, and full clickable links for recruiters and ATS parsers.',
    },
    {
      icon: Layers,
      colorClass: 'bg-emerald-500/10 text-emerald-600',
      title: 'Clean Multi-Page Pagination',
      description:
        'Longer resumes automatically break cleanly across pages with consistent top and bottom margins, non-splitting cards, and zero orphaned headings.',
    },
    {
      icon: Type,
      colorClass: 'bg-indigo-500/10 text-indigo-600',
      title: 'Self-Hosted Executive Fonts',
      description:
        'Inter, EB Garamond, Lato, Source Sans 3, and Roboto are bundled locally so your live preview and downloaded PDF match pixel-for-pixel, even offline.',
    },
    {
      icon: Lock,
      colorClass: 'bg-amber-500/10 text-amber-600',
      title: '100% Private & Zero Sign-Up',
      description:
        'Everything runs inside your browser with automatic localStorage persistence. Your personal data never leaves your device or touches a third-party server.',
    },
    {
      icon: FileJson,
      colorClass: 'bg-purple-500/10 text-purple-600',
      title: 'Portable JSON Backup & Import',
      description:
        'Export your resume data as JSON anytime, keep multiple role-specific versions, and re-import them seamlessly across devices or browsers.',
    },
    {
      icon: Smartphone,
      colorClass: 'bg-teal-500/10 text-teal-600',
      title: 'Responsive Mobile & Desktop Workspace',
      description:
        'Edit comfortably on mobile with dedicated Editor/Preview tabs or side-by-side on desktop with live Fit/Zoom controls and US Letter or A4 support.',
    },
  ];

  const faqs = [
    {
      q: 'Will my resume pass Applicant Tracking Systems (ATS)?',
      a: "Yes. Every PDF you download uses real, selectable vector text rather than a flat picture, so ATS software like Workday, Greenhouse, and Lever can read every word, date, and link cleanly. For the strictest automated portals, choose a single-column format like Jake's Tech Classic, Harvard Classic, or Executive Minimal.",
    },
    {
      q: 'Which template should I pick for my job or industry?',
      a: "Pick Jake's Tech Classic for software, data, and engineering roles; Harvard Classic or Corporate Standard for finance, consulting, and leadership; Executive Navy Sidebar or Forest Banner Sidebar for product, marketing, sales, and modern teams; and Modern Editorial for senior career progression.",
    },
    {
      q: 'Should my resume be one page or two pages?',
      a: 'If you are a student, recent graduate, or have under 5–7 years of experience, aim for one page. For senior, lead, or multi-disciplinary roles, two pages is standard—and Resumify automatically inserts clean top and bottom page margins when your resume flows onto a second page.',
    },
    {
      q: 'Can I switch templates later without losing what I typed?',
      a: 'Yes! Your personal details, summary, work experience, projects, education, skills, and extra sections stay intact whenever you switch layouts in the Templates tab, adjust fonts or colors in Design, or reorder sections in Page & Order.',
    },
    {
      q: 'How do I save my resume and edit it again later?',
      a: 'Your progress saves automatically in your browser so refreshing won’t lose your work. You can also click Export to save a portable JSON file on your device and Import it anytime to update or tailor a resume for a new job.',
    },
    {
      q: 'Should I choose US Letter or A4 page format?',
      a: 'Use US Letter (8.5" × 11") when applying in the United States or Canada, and A4 (210mm × 297mm) for the UK, Europe, Asia, Australia, and most international applications. You can switch formats anytime in the Page & Order tab.',
    },
    {
      q: 'Is Resumify a completely free resume maker with no hidden paywalls?',
      a: 'Yes—Resumify is a completely free resume maker with no sign-up, no watermarks, and no paywalls on PDF exports. Everything runs locally in your browser; your personal details and profile photo are never uploaded to any external server.',
    },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-background via-surface to-surface-secondary/50">
          <div className="container mx-auto px-4 py-14 sm:py-20 lg:py-24 max-w-6xl">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-card shadow-sm text-xs sm:text-sm font-medium text-text-secondary mb-6">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>Resumify • Professional Resume &amp; CV Studio</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-4">
                Your Career. <span className="text-gradient">Your Story.</span> Your Format.
              </h1>

              <p className="text-base sm:text-xl text-text-secondary leading-relaxed mb-8">
                Resumify is a completely free resume maker and CV studio. Build an ATS-ready resume in minutes with 7 modern and classic templates, custom typography, and direct selectable-text vector PDF downloads—with zero sign-up.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center mb-4">
                <Button
                  asChild
                  size="lg"
                  className="gap-2 text-base px-7 h-12 shadow-md resume-hover"
                  onMouseEnter={prefetchStudio}
                  onTouchStart={prefetchStudio}
                >
                  <Link to="/resume-maker">
                    Start Building Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleUploadTrigger}
                  disabled={isParsingUpload}
                  onMouseEnter={prefetchStudio}
                  className="gap-2 text-base px-6 h-12 border-primary/40 text-primary hover:bg-primary/5 hover:text-primary bg-card shadow-sm resume-hover"
                >
                  {isParsingUpload ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileUp className="w-4 h-4" />
                  )}
                  {isParsingUpload ? 'Reading Resume...' : 'Upload Existing Resume'}
                </Button>
                <Button asChild variant="ghost" size="lg" className="gap-2 text-base px-5 h-12">
                  <a href="#templates">
                    <Palette className="w-4 h-4" />
                    Browse 7 Templates
                  </a>
                </Button>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground mb-8">
                Already have a PDF, TXT, or JSON resume? Upload it to auto-fill fields locally (zero AI) &mdash; or start blank in seconds.
              </p>

              <input
                type="file"
                ref={uploadInputRef}
                onChange={handleUploadFileChange}
                accept=".pdf,.txt,.md,.json,application/pdf,text/plain,text/markdown,application/json"
                className="hidden"
              />

              {pendingOutcome && (
                <Suspense fallback={null}>
                  <ResumeParseReviewDialog
                    outcome={pendingOutcome}
                    hasExistingContent={hasExistingDraft}
                    onCancel={() => setPendingOutcome(null)}
                    onConfirm={handleApplyParsedHomeResume}
                  />
                </Suspense>
              )}

              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Direct Vector PDF
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Selectable ATS Text
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Local Browser Auto-Save
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  US Letter &amp; A4
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Template Gallery Showcase */}
        <section
          id="templates"
          className="container mx-auto px-4 py-14 sm:py-20 max-w-6xl [content-visibility:auto] [contain-intrinsic-size:1px_720px]"
        >
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <Badge variant="secondary" className="mb-3">
              7 Curated Layouts
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">
              Modern Sidebar &amp; Classic ATS Templates
            </h2>
            <p className="text-text-secondary text-base sm:text-lg">
              Switch templates anytime without re-entering a single word. Every template exports as a clean, multi-page vector PDF.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATE_CONFIGS.map((tpl) => (
              <Card key={tpl.id} className="flex flex-col justify-between resume-shadow resume-hover">
                <CardHeader className="pb-3 space-y-3">
                  <LandingTemplateThumb id={tpl.id} colors={tpl.colorScheme} />
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{tpl.name}</CardTitle>
                    <Badge variant="outline" className="text-[11px] flex-shrink-0">
                      {tpl.layout}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <p className="text-sm text-text-secondary">{tpl.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tpl.features.map((feat) => (
                        <Badge key={feat} variant="secondary" className="text-[11px] font-normal">
                          {feat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full mt-2">
                    <Link to={`/resume-maker?template=${tpl.id}`} className="gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Use {tpl.name}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Core Features Grid */}
        <section className="border-y border-border bg-card/60 py-14 sm:py-20 [content-visibility:auto] [contain-intrinsic-size:1px_560px]">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-3">
                Built for Speed, Reliability &amp; Recruiter Readability
              </h2>
              <p className="text-text-secondary text-base sm:text-lg">
                Engineered to solve the most common frustrations with online resume builders.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} className="resume-shadow">
                    <CardHeader className="pb-2">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 ${item.colorClass}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="container mx-auto px-4 py-14 sm:py-20 max-w-5xl [content-visibility:auto] [contain-intrinsic-size:1px_400px]">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Ready in Three Simple Steps</h2>
            <p className="text-text-secondary">From blank page to job-ready PDF in under 5 minutes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Upload Existing Resume or Start Blank',
                body: 'Upload your existing PDF, TXT, or JSON resume to auto-fill your details locally—or start blank or load sample data in one click.',
              },
              {
                step: '02',
                title: 'Pick a Template & Theme',
                body: "Select Executive Navy Sidebar, Forest Banner Sidebar, Jake's Tech Classic, or Harvard Classic and fine-tune colors.",
              },
              {
                step: '03',
                title: 'Download Selectable PDF',
                body: 'Click Download PDF to save a clean, multi-page vector PDF directly to your Downloads folder.',
              },
            ].map((item) => (
              <article
                key={item.step}
                className="p-6 rounded-xl border border-border bg-card resume-shadow"
              >
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Step {item.step}
                </span>
                <h3 className="text-lg font-semibold mt-2 mb-2">{item.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-border bg-surface-secondary/50 py-14 sm:py-16 [content-visibility:auto] [contain-intrinsic-size:1px_640px]"
        >
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                Frequently Asked Questions
              </h2>
              <p className="text-sm sm:text-base text-text-secondary">
                Everything you need to know about templates, ATS compatibility, and downloading your PDF.
              </p>
            </div>
            <Card className="resume-shadow px-5 sm:px-7 py-2">
              <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
                {faqs.map((faq, idx) => (
                  <AccordionItem
                    key={faq.q}
                    value={`item-${idx}`}
                    className={idx === faqs.length - 1 ? 'border-b-0' : ''}
                  >
                    <AccordionTrigger className="text-left text-sm sm:text-base font-semibold hover:no-underline">
                      {faq.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-text-secondary leading-relaxed">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>

            {/* Bottom CTA */}
            <div className="text-center mt-12">
              <Card className="resume-shadow border-primary/20 bg-card">
                <CardContent className="py-8 px-6">
                  <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                    Create Your Next Resume Today
                  </h2>
                  <p className="text-text-secondary mb-6 max-w-xl mx-auto">
                    No paywalls, no watermarks, and no account required. Start editing now and download your ATS-ready PDF in seconds.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button asChild size="lg" className="gap-2 px-7 h-12 resume-hover">
                      <Link to="/resume-maker">
                        Launch Resume Builder
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={handleUploadTrigger}
                      disabled={isParsingUpload}
                      className="gap-2 px-6 h-12 border-primary/40 text-primary hover:bg-primary/5 hover:text-primary resume-hover"
                    >
                      <FileUp className="w-4 h-4" />
                      Upload Existing Resume
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-8 sm:py-9 max-w-6xl">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            {/* Brand & Motto */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-gradient-primary flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <span className="text-base font-bold text-foreground">Resumify</span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary">
                Professional Resume &amp; CV Studio &middot; Your Career. Your Story. Your Format.
              </p>
            </div>

            {/* Footer Links */}
            <nav
              aria-label="Footer Navigation"
              className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-medium text-text-secondary w-full max-w-xs sm:w-auto sm:max-w-none text-center"
            >
              <Link to="/resume-maker" className="py-1 hover:text-foreground transition-colors">
                Builder
              </Link>
              <Link to="/about" className="py-1 hover:text-foreground transition-colors">
                About
              </Link>
              <a
                href="https://afif.systemsage.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="py-1 hover:text-foreground transition-colors"
              >
                Website
              </a>
              <a
                href="https://github.com/Afif718"
                target="_blank"
                rel="noopener noreferrer"
                className="py-1 hover:text-foreground transition-colors"
              >
                GitHub
              </a>
            </nav>
          </div>

          <div className="mt-6 pt-5 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-light text-center sm:text-left">
            <p>100% private, completely free resume maker &mdash; zero sign-up, zero paywalls, zero tracking.</p>
            <p>
              Built by{' '}
              <Link to="/about" className="text-text-secondary hover:text-foreground font-medium transition-colors">
                M. H. A. Afif
              </Link>{' '}
              &middot; PolyForm Noncommercial 1.0.0
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
