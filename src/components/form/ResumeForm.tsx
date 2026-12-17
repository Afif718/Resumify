import React, { useState } from 'react';
import { PersonalInfoForm } from './sections/PersonalInfoForm';
import { SummaryForm } from './sections/SummaryForm';
import { ExperienceForm } from './sections/ExperienceForm';
import { EducationForm } from './sections/EducationForm';
import { ProjectsForm } from './sections/ProjectsForm';
import { SkillsForm } from './sections/SkillsForm';
import { CustomSectionsForm } from './sections/CustomSectionsForm';
import { TemplateSelector } from './sections/TemplateSelector';
import { ColorCustomizer } from './sections/ColorCustomizer';
import { SectionManager } from './sections/SectionManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { useResume } from '../../contexts/ResumeContext';
import { isResumeEmpty } from '../../utils/resumeHelpers';
import {
  FileUp,
  LayoutGrid,
  Loader2,
  PenLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export type BuilderPanel = 'templates' | 'content' | 'design' | 'layout';

interface ResumeFormProps {
  activePanel: BuilderPanel;
  onNavigatePanel?: (panel: BuilderPanel) => void;
  onLoadSample?: () => void;
  onUploadClick?: () => void;
  onUploadFile?: (file: File) => void;
  isParsingUpload?: boolean;
}

export const ResumeForm: React.FC<ResumeFormProps> = ({
  activePanel,
  onNavigatePanel,
  onLoadSample,
  onUploadClick,
  onUploadFile,
  isParsingUpload = false,
}) => {
  const [activeTab, setActiveTab] = useState('personal');
  const [startCardDismissed, setStartCardDismissed] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const { state } = useResume();
  const isResumeBlank = isResumeEmpty(state.resumeData);

  const handleStartBlank = () => {
    setStartCardDismissed(true);
    setActiveTab('personal');
    window.setTimeout(() => {
      document.getElementById('fullName')?.focus();
    }, 50);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && onUploadFile) {
      onUploadFile(file);
    }
  };

  if (activePanel === 'templates') {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
        <TemplateSelector
          onContinueToContent={onNavigatePanel ? () => onNavigatePanel('content') : undefined}
          onOpenDesign={onNavigatePanel ? () => onNavigatePanel('design') : undefined}
        />
      </div>
    );
  }

  if (activePanel === 'content') {
    return (
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
        <div className="px-4 sm:px-6 pt-3 pb-3 border-b border-border flex-shrink-0 bg-card">
          <TabsList className="grid w-full h-auto min-h-10 grid-cols-2 sm:grid-cols-4 gap-1">
            <TabsTrigger value="personal" className="text-xs px-2 py-2 whitespace-normal text-center">
              Personal
            </TabsTrigger>
            <TabsTrigger value="experience" className="text-xs px-2 py-2 whitespace-normal text-center">
              Work &amp; Projects
            </TabsTrigger>
            <TabsTrigger value="education" className="text-xs px-2 py-2 whitespace-normal text-center">
              Education &amp; Skills
            </TabsTrigger>
            <TabsTrigger value="extra" className="text-xs px-2 py-2 whitespace-normal text-center">
              Extra Sections
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {isResumeBlank && !startCardDismissed && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 flex flex-col gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  How would you like to start?
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Upload an existing resume to auto-fill your fields locally (no AI), or start blank right below.
                </p>
              </div>

              {onUploadClick && (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => !isParsingUpload && onUploadClick()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isParsingUpload) {
                      e.preventDefault();
                      onUploadClick();
                    }
                  }}
                  className={`rounded-lg border-2 border-dashed p-3.5 text-center cursor-pointer transition-colors bg-background/90 ${
                    isDraggingOver
                      ? 'border-primary bg-primary/10'
                      : 'border-primary/35 hover:border-primary/70'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    {isParsingUpload ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <FileUp className="w-5 h-5 text-primary" />
                    )}
                    <p className="text-xs sm:text-sm font-medium text-foreground">
                      {isParsingUpload
                        ? 'Reading resume locally...'
                        : 'Upload Existing Resume (PDF, TXT, JSON)'}
                    </p>
                    <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>Best-effort non-AI parsing &middot; 100% private in browser</span>
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  className="h-8 text-xs gap-1.5"
                  onClick={handleStartBlank}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Start Blank
                </Button>
                {onNavigatePanel && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1.5 bg-background"
                    onClick={() => onNavigatePanel('templates')}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Browse 7 Templates
                  </Button>
                )}
                {onLoadSample && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs gap-1.5"
                    onClick={onLoadSample}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Use Sample
                  </Button>
                )}
              </div>
            </div>
          )}

          <TabsContent value="personal" className="space-y-6 mt-0">
            <PersonalInfoForm />
            <SummaryForm />
          </TabsContent>

          <TabsContent value="experience" className="space-y-6 mt-0">
            <ExperienceForm />
            <ProjectsForm />
          </TabsContent>

          <TabsContent value="education" className="space-y-6 mt-0">
            <EducationForm />
            <SkillsForm />
          </TabsContent>

          <TabsContent value="extra" className="space-y-6 mt-0">
            <CustomSectionsForm />
          </TabsContent>
        </div>
      </Tabs>
    );
  }

  if (activePanel === 'design') {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
        <ColorCustomizer />
      </div>
    );
  }

  if (activePanel === 'layout') {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
        <SectionManager />
      </div>
    );
  }

  return null;
};
