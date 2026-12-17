import React, { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useResume } from '../../contexts/ResumeContext';
import { TechSidebarTemplate } from './templates/TechSidebarTemplate';
import { BusinessProfessionalTemplate } from './templates/BusinessProfessionalTemplate';
import { ModernMinimalTemplate } from './templates/ModernMinimalTemplate';
import { ElegantTimelineTemplate } from './templates/ElegantTimelineTemplate';
import { CreativeModernTemplate } from './templates/CreativeModernTemplate';
import { JakeClassicTemplate } from './templates/JakeClassicTemplate';
import { HarvardExecutiveTemplate } from './templates/HarvardExecutiveTemplate';
import { isResumeEmpty, resolveCssFontFamily, withSampleFallback } from '../../utils/resumeHelpers';
import { Button } from '../ui/button';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';

interface ResumePreviewProps {
  onPageCountChange?: (pageCount: number) => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = memo(({
  onPageCountChange,
}) => {
  const { state } = useResume();
  const deferredData = useDeferredValue(state.resumeData);
  const isSamplePreview = isResumeEmpty(deferredData);
  const resumeData = useMemo(() => withSampleFallback(deferredData), [deferredData]);

  // Observe the non-scrolling outer wrapper so scrollbars never trigger ResizeObserver loops
  const outerRef = useRef<HTMLDivElement>(null);
  const contentMeasureRef = useRef<HTMLDivElement>(null);

  const [outerWidth, setOuterWidth] = useState(640);
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit');
  const [manualScale, setManualScale] = useState(0.75);
  const [contentHeight, setContentHeight] = useState(0);

  const isA4 = resumeData.pageFormat === 'a4';
  const isFullBleed =
    resumeData.template === 'tech-sidebar' ||
    resumeData.template === 'creative-modern';
  // 96 DPI standard CSS pixel dimensions: A4 = 210x297mm, Letter = 8.5x11in
  const pageWidth = isA4 ? 794 : 816;
  const pageHeight = isA4 ? 1123 : 1056;
  const pagePaddingPx = isFullBleed ? 0 : 54;

  // Observe non-scrolling outer wrapper width
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateSize = () => {
      const next = Math.round(el.clientWidth);
      if (next > 0) {
        setOuterWidth((prev) => (Math.abs(prev - next) >= 2 ? next : prev));
      }
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Observe natural height of the inner unpadded content wrapper (never minHeight-locked)
  useEffect(() => {
    const el = contentMeasureRef.current;
    if (!el) return;

    const measure = () => {
      const natural = Math.round(el.scrollHeight + pagePaddingPx * 2);
      setContentHeight((prev) => (Math.abs(prev - natural) >= 2 ? natural : prev));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pagePaddingPx]);

  const effectivePages = Math.max(
    1,
    Math.ceil(Math.max(1, contentHeight - 8) / pageHeight)
  );

  useEffect(() => {
    onPageCountChange?.(effectivePages);
  }, [effectivePages, onPageCountChange]);

  // Reserve scrollbar + horizontal padding allowance so fit mode never triggers horizontal overflow
  const horizontalAllowance = (outerWidth < 500 ? 24 : 44) + 16;
  const fitScale = Math.max(
    0.25,
    Math.min(1, (outerWidth - horizontalAllowance) / pageWidth)
  );
  const activeScale = zoomMode === 'fit' ? fitScale : manualScale;

  const totalCanvasHeight = Math.max(pageHeight, effectivePages * pageHeight);

  const handleZoomIn = () => {
    const next = Math.min(1.3, Number((activeScale + 0.1).toFixed(2)));
    setZoomMode('manual');
    setManualScale(next);
  };

  const handleZoomOut = () => {
    const next = Math.max(0.3, Number((activeScale - 0.1).toFixed(2)));
    setZoomMode('manual');
    setManualScale(next);
  };

  const handleFitWidth = () => {
    setZoomMode('fit');
  };

  const renderTemplate = () => {
    switch (resumeData.template) {
      case 'jake-classic':
        return <JakeClassicTemplate data={resumeData} />;
      case 'harvard-executive':
        return <HarvardExecutiveTemplate data={resumeData} />;
      case 'tech-sidebar':
        return <TechSidebarTemplate data={resumeData} />;
      case 'business-professional':
        return <BusinessProfessionalTemplate data={resumeData} />;
      case 'modern-minimal':
        return <ModernMinimalTemplate data={resumeData} />;
      case 'elegant-timeline':
        return <ElegantTimelineTemplate data={resumeData} />;
      case 'creative-modern':
        return <CreativeModernTemplate data={resumeData} />;
      default:
        return <JakeClassicTemplate data={resumeData} />;
    }
  };

  return (
    <div ref={outerRef} className="w-full h-full flex flex-col overflow-hidden">
      {/* Subtle Zoom & Page Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-card/80 border-b border-border text-xs flex-shrink-0">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="font-medium text-foreground">
            {isA4 ? 'A4' : 'US Letter'}
          </span>
          <span>•</span>
          <span>
            {effectivePages} {effectivePages === 1 ? 'Page' : 'Pages'}
          </span>
          {isSamplePreview && (
            <span
              className="hidden sm:inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium"
              title="Showing sample resume preview until you enter your own details"
            >
              Sample preview
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            className="h-7 w-7 p-0"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <span className="min-w-[44px] text-center font-medium tabular-nums">
            {Math.round(activeScale * 100)}%
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            className="h-7 w-7 p-0"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button
            type="button"
            variant={zoomMode === 'fit' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={handleFitWidth}
            className="h-7 px-2 text-xs gap-1"
            title="Fit to panel width"
          >
            <Maximize2 className="w-3 h-3" />
            Fit
          </Button>
        </div>
      </div>

      {/* Scrollable Preview Stage */}
      <div
        className={`flex-1 overflow-y-auto ${
          zoomMode === 'fit' ? 'overflow-x-hidden' : 'overflow-x-auto'
        } p-3 sm:p-5 flex justify-center items-start bg-surface-secondary`}
        style={{ scrollbarGutter: 'stable' }}
      >
        <div
          className="relative flex-shrink-0"
          style={{
            width: Math.floor(pageWidth * activeScale),
            height: Math.ceil(totalCanvasHeight * activeScale),
          }}
        >
          <div
            className="bg-white rounded-md shadow-xl relative overflow-hidden"
            style={{
              width: pageWidth,
              minHeight: totalCanvasHeight,
              transform: `scale(${activeScale})`,
              transformOrigin: 'top left',
            }}
          >
            {/* Actual flowable resume sheet */}
            <div
              id="resume-content"
              className="w-full relative print:shadow-none print:rounded-none flex flex-col"
              style={{
                width: pageWidth,
                minHeight: totalCanvasHeight,
                padding: `${pagePaddingPx}px`,
                fontFamily: resolveCssFontFamily(resumeData.fontFamily),
                color: resumeData.colors.text || '#1f2937',
                backgroundColor: resumeData.colors.background || '#ffffff',
                boxSizing: 'border-box',
              }}
            >
              {isFullBleed && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-0 w-[34%]"
                  style={{ backgroundColor: resumeData.colors.primary }}
                />
              )}
              <div ref={contentMeasureRef} className="w-full flex-1 flex flex-col relative z-[1]">
                {renderTemplate()}
              </div>
            </div>

            {/* Visual multi-page boundary markers matching PDF page height */}
            {Array.from({ length: effectivePages - 1 }).map((_, idx) => {
              const breakTop = (idx + 1) * pageHeight;
              return (
                <div
                  key={`page-break-${idx}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 flex items-center justify-center"
                  style={{ top: breakTop - 12 }}
                >
                  <div className="w-full border-t-2 border-dashed border-primary/45 relative">
                    <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-primary text-primary-foreground text-[10px] font-medium px-2.5 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                      Page {idx + 2} • PDF starts with full page margin
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

ResumePreview.displayName = 'ResumePreview';
