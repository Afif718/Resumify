import React from 'react';
import { useResume } from '../../../contexts/ResumeContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { TEMPLATE_CONFIGS, TemplateType } from '../../../types/resume';
import { Check, Eye, Palette, PenLine } from 'lucide-react';

interface TemplateSelectorProps {
  onContinueToContent?: () => void;
  onOpenDesign?: () => void;
}

const TemplateMiniPreview: React.FC<{ id: TemplateType; colors: string[] }> = ({
  id,
  colors,
}) => {
  const primary = colors[0] || '#13314d';
  const secondary = colors[1] || '#64748b';

  if (id === 'tech-sidebar') {
    return (
      <div className="w-full h-24 rounded border border-border bg-white overflow-hidden flex shadow-sm">
        <div className="w-[34%] h-full p-2 flex flex-col items-center gap-1.5" style={{ backgroundColor: primary }}>
          <div className="w-6 h-6 rounded-full border border-white/90 bg-white/25" />
          <div className="w-full space-y-1 mt-1">
            <div className="h-1 w-3/4 bg-white/80 rounded" />
            <div className="h-0.5 w-full bg-white/40 rounded" />
            <div className="h-0.5 w-4/5 bg-white/40 rounded" />
            <div className="h-1 w-3/4 bg-white/80 rounded mt-1.5" />
            <div className="h-0.5 w-full bg-white/40 rounded" />
          </div>
        </div>
        <div className="flex-1 p-2 space-y-1.5">
          <div className="h-2.5 w-2/3 rounded" style={{ backgroundColor: primary }} />
          <div className="h-1 w-1/2 bg-slate-300 rounded" />
          <div className="border-l border-slate-300 pl-1.5 space-y-1 mt-2">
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
      <div className="w-full h-24 rounded border border-border bg-white overflow-hidden flex shadow-sm">
        <div className="w-[34%] h-full flex flex-col" style={{ backgroundColor: primary }}>
          <div className="h-8 w-full flex items-center justify-center" style={{ backgroundColor: secondary }}>
            <div className="w-5 h-5 rounded-sm bg-white/85" />
          </div>
          <div className="p-2 space-y-1">
            <div className="h-1 w-4/5 bg-white/80 rounded" />
            <div className="h-0.5 w-full bg-white/45 rounded" />
            <div className="h-0.5 w-3/4 bg-white/45 rounded" />
          </div>
        </div>
        <div className="flex-1 p-2 space-y-1.5">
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

  return (
    <div className="w-full h-24 rounded border border-border bg-white overflow-hidden p-2.5 space-y-1.5 shadow-sm">
      <div
        className={`h-2.5 w-1/2 rounded ${
          id === 'modern-minimal' || id === 'elegant-timeline' ? '' : 'mx-auto'
        }`}
        style={{ backgroundColor: primary }}
      />
      <div
        className={`h-1 w-2/3 bg-slate-300 rounded ${
          id === 'modern-minimal' || id === 'elegant-timeline' ? '' : 'mx-auto'
        }`}
      />
      <div className="pt-1 space-y-1">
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

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  onContinueToContent,
  onOpenDesign,
}) => {
  const { state, updateTemplate, updateFontFamily, updateColors } = useResume();
  const { template: selectedTemplate } = state.resumeData;

  const selectTemplate = (templateId: TemplateType) => {
    updateTemplate(templateId);
    const matched = TEMPLATE_CONFIGS.find((t) => t.id === templateId);
    if (matched) {
      updateFontFamily(matched.fontFamily);
      updateColors(matched.defaultColors);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Choose Your Resume Template</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Switch layouts anytime — your entered details stay intact.
            </p>
          </div>
          {(onOpenDesign || onContinueToContent) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {onOpenDesign && (
                <Button variant="outline" size="sm" onClick={onOpenDesign} className="h-8 text-xs gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  Fonts &amp; Colors
                </Button>
              )}
              {onContinueToContent && (
                <Button variant="secondary" size="sm" onClick={onContinueToContent} className="h-8 text-xs gap-1.5">
                  <PenLine className="w-3.5 h-3.5" />
                  Edit Content
                </Button>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
          {TEMPLATE_CONFIGS.map((template) => (
            <Card
              key={template.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedTemplate === template.id
                  ? 'ring-2 ring-primary border-primary'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => selectTemplate(template.id)}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  <TemplateMiniPreview id={template.id} colors={template.colorScheme} />

                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-base">{template.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {template.description}
                      </p>
                    </div>
                    {selectedTemplate === template.id && (
                      <div className="flex-shrink-0">
                        <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-xs">
                      {template.layout}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {template.fontFamily}
                    </Badge>
                  </div>

                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {template.features.slice(0, 3).map((feature, index) => (
                      <li key={index} className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={selectedTemplate === template.id ? 'default' : 'outline'}
                    size="sm"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectTemplate(template.id);
                    }}
                  >
                    {selectedTemplate === template.id ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Selected
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-2" />
                        Use Template
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">Template Guidelines</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Sidebar templates include selectable text layers for modern ATS compatibility</li>
            <li>• Single-column templates (Jake's Classic, Harvard, Executive Minimal) provide maximum ATS parse safety</li>
            <li>• Colors and fonts automatically pair with each template and can be customized anytime in the Design tab</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
