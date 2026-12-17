import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ResumeProvider, useResume } from '../contexts/ResumeContext';
import { Header } from '../components/layout/Header';
import { BuilderPanel, ResumeForm } from '../components/form/ResumeForm';
import { ResumeParseReviewDialog } from '../components/form/ResumeParseReviewDialog';
import { ResumePreview } from '../components/preview/ResumePreview';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';
import {
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileText,
  LayoutGrid,
  Loader2,
  Palette,
  PenLine,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { TEMPLATE_CONFIGS, TemplateType } from '../types/resume';
import { exportResumeAsJSON } from '../utils/resumeImportExport';
import type { ParsedResumeOutcome } from '../utils/resumeParser';
import { isResumeEmpty, withSampleFallback } from '../utils/resumeHelpers';
import { useToast } from '../components/ui/use-toast';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const ResumeContent: React.FC = () => {
  useDocumentMeta(
    'Studio — Resumify | Completely Free Resume Maker',
    "Your Career. Your Story. Your Format. Use Resumify's completely free resume maker to build and customize your ATS-friendly resume or CV with 7 templates, live preview, and direct selectable-text vector PDF download."
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [activePanel, setActivePanel] = useState<BuilderPanel>('content');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isParsingUpload, setIsParsingUpload] = useState(false);
  const [pendingParsedOutcome, setPendingParsedOutcome] = useState<ParsedResumeOutcome | null>(
    null
  );

  const {
    state,
    exportResumeData,
    importResumeData,
    loadSampleResume,
    resetResume,
    updateTemplate,
    updateFontFamily,
    updateColors,
  } = useResume();
  const [showSamplePopup, setShowSamplePopup] = useState(
    () =>
      !(location.state as { fromHomeUpload?: boolean } | null)?.fromHomeUpload &&
      (isResumeEmpty(state.resumeData) ||
        state.resumeData.personalInfo.email === 'alex.morgan@example.com')
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    void import('../utils/studioFonts');
  }, []);

  useEffect(() => {
    const navState = location.state as { fromHomeUpload?: boolean } | null;
    if (!navState?.fromHomeUpload) return;
    toast({
      title: 'Resume Details Imported',
      description: 'Review and polish any extracted fields across your Content tabs.',
    });
    navigate('.', { replace: true, state: null });
    // Run only when arriving from home page resume upload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!showSamplePopup) return;
    const timer = window.setTimeout(() => setShowSamplePopup(false), 10000);
    return () => window.clearTimeout(timer);
  }, [showSamplePopup]);

  useEffect(() => {
    const requestedTemplate = searchParams.get('template') as TemplateType | null;
    if (!requestedTemplate) return;
    const matched = TEMPLATE_CONFIGS.find((t) => t.id === requestedTemplate);
    if (matched) {
      updateTemplate(matched.id);
      updateFontFamily(matched.fontFamily);
      updateColors(matched.defaultColors);
      setActivePanel('templates');
      toast({
        title: `Template Selected: ${matched.name}`,
        description: 'Ready to edit your details or explore all 7 layouts.',
      });
    }
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('template');
    setSearchParams(nextParams, { replace: true });
    // Run only when URL search param changes on initial navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeTemplateConfig =
    TEMPLATE_CONFIGS.find((t) => t.id === state.resumeData.template) || TEMPLATE_CONFIGS[0];

  const openTemplatesFromPreview = () => {
    setActivePanel('templates');
    setMobileView('edit');
  };

  const handleDownloadPDF = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      // Yield one frame so the button spinner paints immediately (keeps INP crisp)
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const { downloadResumePdf } = await import('../pdf/pdfExport');
      const filename = await downloadResumePdf(withSampleFallback(exportResumeData()));
      toast({
        title: 'PDF Downloaded',
        description: `Saved "${filename}" with selectable ATS-friendly text.`,
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: 'PDF Generation Failed',
        description: 'There was an error generating your PDF. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportJSON = () => {
    const success = exportResumeAsJSON(exportResumeData());
    if (success) {
      toast({
        title: 'Resume Exported',
        description: 'Your resume data has been saved as a JSON file.',
      });
    } else {
      toast({
        title: 'Export Failed',
        description: 'There was an error exporting your resume.',
        variant: 'destructive',
      });
    }
  };

  const handleUploadTrigger = () => {
    fileInputRef.current?.click();
  };

  const processUploadedFile = async (file: File) => {
    if (isParsingUpload) return;
    setIsParsingUpload(true);
    try {
      const { parseResumeFile } = await import('../utils/resumeParser');
      const outcome = await parseResumeFile(file, state.resumeData);

      if (outcome.stats.sourceType === 'json') {
        importResumeData(outcome.resumeData);
        setShowSamplePopup(false);
        toast({
          title: 'Resume Imported',
          description: 'Your JSON resume backup has been loaded successfully.',
        });
      } else {
        setPendingParsedOutcome(outcome);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not read this file. Please try a text-based PDF, TXT, or JSON file.';
      toast({
        title: 'Resume Upload Failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsParsingUpload(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await processUploadedFile(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyParsedResume = () => {
    if (!pendingParsedOutcome) return;
    importResumeData(pendingParsedOutcome.resumeData);
    setPendingParsedOutcome(null);
    setShowSamplePopup(false);
    setActivePanel('content');
    setMobileView('edit');
    toast({
      title: 'Resume Details Applied',
      description: 'Review and polish any extracted fields across your Content tabs.',
    });
  };

  const handleLoadSample = () => {
    loadSampleResume();
    toast({
      title: 'Sample Resume Loaded',
      description: 'You can edit any field or switch templates to preview.',
    });
  };

  const handleReset = () => {
    resetResume();
    toast({
      title: 'Resume Cleared',
      description: 'All fields have been reset.',
    });
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header />

      {showSamplePopup && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2 z-[60] sm:w-full sm:max-w-md rounded-xl border border-slate-700 bg-slate-900 text-slate-50 shadow-xl px-4 py-3 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">Sample Resume Preview</p>
            <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
              A sample resume is shown in the preview so you can explore layouts right away. Enter your own details anytime to replace it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSamplePopup(false)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white transition-colors p-0.5 rounded flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-5 flex-1 flex flex-col">
        {/* Mobile / Tablet View Switcher & Quick PDF Button */}
        <div className="lg:hidden mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            <Button
              variant={mobileView === 'edit' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMobileView('edit')}
              className="gap-1.5 h-8 px-3"
            >
              <FileText className="w-4 h-4" />
              Editor
            </Button>
            <Button
              variant={mobileView === 'preview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setMobileView('preview')}
              className="gap-1.5 h-8 px-3"
            >
              <Eye className="w-4 h-4" />
              Preview
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleUploadTrigger}
              disabled={isParsingUpload}
              className="gap-1.5 h-9 px-2.5 border-primary/40 text-primary hover:bg-primary/5 hover:text-primary"
              title="Upload existing resume (.pdf, .txt, .md, or .json)"
            >
              {isParsingUpload ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              <span>Upload</span>
            </Button>

            <Button
              size="sm"
              variant="default"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPdf}
              className="gap-1.5 h-9 px-3"
            >
              {isGeneratingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
            </Button>
          </div>
        </div>

        {/* Main Responsive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-[1600px] w-full mx-auto flex-1">
          {/* Studio Workspace Panel */}
          <section
            className={cn(
              'lg:col-span-5 xl:col-span-5 bg-card rounded-xl shadow-lg border border-border overflow-hidden flex flex-col',
              'min-h-[520px] lg:h-[calc(100vh-7.5rem)] lg:min-h-[580px]',
              mobileView === 'edit' ? 'flex' : 'hidden lg:flex'
            )}
          >
            <div className="border-b border-border flex-shrink-0 bg-card">
              <div className="grid grid-cols-2 sm:grid-cols-4">
                <Button
                  type="button"
                  variant={activePanel === 'templates' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('templates')}
                  className="rounded-none border-r border-b sm:border-b-0 border-border px-2.5 sm:px-3 py-3 h-11 text-xs font-medium justify-center gap-1.5"
                >
                  <LayoutGrid className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Templates</span>
                  <Badge
                    variant={activePanel === 'templates' ? 'secondary' : 'outline'}
                    className="h-4 px-1 text-[10px] leading-none font-semibold"
                  >
                    {TEMPLATE_CONFIGS.length}
                  </Badge>
                </Button>
                <Button
                  type="button"
                  variant={activePanel === 'content' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('content')}
                  className="rounded-none sm:border-r border-b sm:border-b-0 border-border px-2.5 sm:px-3 py-3 h-11 text-xs font-medium justify-center gap-1.5"
                >
                  <PenLine className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Content</span>
                </Button>
                <Button
                  type="button"
                  variant={activePanel === 'design' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('design')}
                  className="rounded-none border-r border-border px-2.5 sm:px-3 py-3 h-11 text-xs font-medium justify-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Design</span>
                </Button>
                <Button
                  type="button"
                  variant={activePanel === 'layout' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('layout')}
                  className="rounded-none px-2.5 sm:px-3 py-3 h-11 text-xs font-medium justify-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Page &amp; Order</span>
                </Button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
              <ResumeForm
                activePanel={activePanel}
                onNavigatePanel={setActivePanel}
                onLoadSample={handleLoadSample}
                onUploadClick={handleUploadTrigger}
                onUploadFile={processUploadedFile}
                isParsingUpload={isParsingUpload}
              />
            </div>
          </section>

          {/* Preview & Actions Panel */}
          <section
            className={cn(
              'lg:col-span-7 xl:col-span-7 bg-card rounded-xl shadow-lg border border-border overflow-hidden flex flex-col',
              'min-h-[560px] lg:h-[calc(100vh-7.5rem)] lg:min-h-[580px]',
              mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
            )}
          >
            <div className="border-b border-border px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold">Live Preview</h2>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openTemplatesFromPreview}
                  className="h-7 px-2.5 text-xs gap-1.5 font-medium"
                  title="Switch template"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-primary" />
                  <span className="truncate max-w-[170px]">{activeTemplateConfig.name}</span>
                </Button>
                <span
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-500/10 px-2 py-0.5 rounded-full"
                  title="All changes are saved automatically in your browser"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Auto-saved
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="flex items-center gap-1.5 px-2.5 h-8 text-xs"
                  onClick={handleLoadSample}
                  title="Load sample resume"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sample</span>
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="flex items-center gap-1.5 px-2.5 h-8 text-xs text-destructive hover:text-destructive"
                      title="Reset resume"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Reset resume data?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will clear all entered information and restore default template settings.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleReset}>Reset</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1.5 px-2.5 h-8 text-xs border-primary/40 text-primary hover:bg-primary/5 hover:text-primary"
                  onClick={handleUploadTrigger}
                  disabled={isParsingUpload}
                  title="Upload existing resume (.pdf, .txt, .md, or .json)"
                >
                  {isParsingUpload ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isParsingUpload ? 'Parsing...' : 'Upload Resume'}</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1.5 px-2.5 h-8 text-xs"
                  onClick={handleExportJSON}
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Export</span>
                </Button>

                <Button
                  size="sm"
                  variant="default"
                  className="flex items-center gap-1.5 px-3 h-8 text-xs"
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPdf}
                >
                  {isGeneratingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isGeneratingPdf ? 'Downloading...' : 'Download PDF'}</span>
                </Button>
              </div>
            </div>

            {/* Hidden file input for PDF / TXT / MD / JSON resume upload */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.txt,.md,.json,application/pdf,text/plain,text/markdown,application/json"
              className="hidden"
            />

            <ResumeParseReviewDialog
              outcome={pendingParsedOutcome}
              hasExistingContent={!isResumeEmpty(state.resumeData)}
              onCancel={() => setPendingParsedOutcome(null)}
              onConfirm={handleApplyParsedResume}
            />

            <div className="flex-1 min-h-0 overflow-hidden bg-surface-secondary">
              <ResumePreview />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export const ResumeMaker: React.FC = () => {
  return (
    <ResumeProvider>
      <ResumeContent />
    </ResumeProvider>
  );
};
