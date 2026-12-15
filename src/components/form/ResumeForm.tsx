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
import { LayoutGrid, Sparkles, Upload } from 'lucide-react';

export type BuilderPanel = 'templates' | 'content' | 'design' | 'layout';

interface ResumeFormProps {
  activePanel: BuilderPanel;
  onNavigatePanel?: (panel: BuilderPanel) => void;
  onLoadSample?: () => void;
  onImportJSON?: () => void;
}

export const ResumeForm: React.FC<ResumeFormProps> = ({
  activePanel,
  onNavigatePanel,
  onLoadSample,
  onImportJSON,
}) => {
  const [activeTab, setActiveTab] = useState('personal');
  const { state } = useResume();
  const { personalInfo, summary, experience, education, projects } = state.resumeData;

  const isResumeBlank =
    !personalInfo.fullName?.trim() &&
    !summary?.trim() &&
    experience.length === 0 &&
    education.length === 0 &&
    projects.length === 0;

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
          {isResumeBlank && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 sm:p-4 flex flex-col gap-2.5">
              <div>
                <p className="text-sm font-semibold text-foreground">Quick Start</p>
                <p className="text-xs text-muted-foreground">
                  Start typing below, pick one of 7 resume templates first, or load sample content to see the live layout immediately.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {onNavigatePanel && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs gap-1.5"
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
                    variant="outline"
                    className="h-8 text-xs gap-1.5 bg-background"
                    onClick={onLoadSample}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Load Sample Resume
                  </Button>
                )}
                {onImportJSON && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1.5 bg-background"
                    onClick={onImportJSON}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Import JSON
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
