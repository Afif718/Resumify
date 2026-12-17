import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertTriangle, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { ParsedResumeOutcome } from '../../utils/resumeParser';

interface ResumeParseReviewDialogProps {
  outcome: ParsedResumeOutcome | null;
  hasExistingContent: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResumeParseReviewDialog: React.FC<ResumeParseReviewDialogProps> = ({
  outcome,
  hasExistingContent,
  onCancel,
  onConfirm,
}) => {
  if (!outcome) return null;

  const { resumeData, stats, warnings } = outcome;
  const { personalInfo } = resumeData;

  const summaryItems = [
    { label: 'Experience', count: stats.experienceCount },
    { label: 'Education', count: stats.educationCount },
    { label: 'Projects', count: stats.projectCount },
    { label: 'Skills', count: stats.skillCount },
    { label: 'Extra Sections', count: stats.customSectionCount },
    { label: 'Summary', count: stats.hasSummary ? 1 : 0 },
  ];

  return (
    <Dialog open={Boolean(outcome)} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="secondary" className="text-[11px] uppercase">
              {stats.sourceType}
            </Badge>
            {stats.sourceType === 'pdf' && (
              <span className="text-xs text-muted-foreground">
                {stats.pageCount} {stats.pageCount === 1 ? 'page' : 'pages'}
              </span>
            )}
          </div>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="truncate">Review Extracted Resume</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Extracted locally from <strong>{stats.fileName}</strong> without AI. Review what was found before applying it to the editor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          {/* Contact summary */}
          <div className="rounded-lg border border-border bg-surface p-3 space-y-1.5 text-xs sm:text-sm">
            <p className="font-semibold text-foreground">Detected Personal Details</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-text-secondary">
              <p className="truncate">
                <span className="font-medium text-foreground">Name:</span>{' '}
                {personalInfo.fullName || 'Not detected'}
              </p>
              <p className="truncate">
                <span className="font-medium text-foreground">Title:</span>{' '}
                {personalInfo.jobTitle || 'Not detected'}
              </p>
              <p className="truncate">
                <span className="font-medium text-foreground">Email:</span>{' '}
                {personalInfo.email || 'Not detected'}
              </p>
              <p className="truncate">
                <span className="font-medium text-foreground">Phone:</span>{' '}
                {personalInfo.phone || 'Not detected'}
              </p>
              <p className="truncate">
                <span className="font-medium text-foreground">Location:</span>{' '}
                {personalInfo.location || 'Not detected'}
              </p>
              <p className="truncate">
                <span className="font-medium text-foreground">Links:</span>{' '}
                {stats.linksFound > 0 ? `${stats.linksFound} detected` : 'None'}
              </p>
            </div>
          </div>

          {/* Section counts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {summaryItems.map((item) => {
              const found = item.count > 0;
              return (
                <div
                  key={item.label}
                  className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                    found
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-foreground'
                      : 'border-border bg-muted/40 text-muted-foreground'
                  }`}
                >
                  <span className="truncate font-medium">{item.label}</span>
                  <span className="flex items-center gap-1 font-semibold flex-shrink-0">
                    {found && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>

          {warnings.length > 0 && (
            <Alert className="border-amber-500/40 bg-amber-500/10 py-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-xs space-y-1">
                {warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {hasExistingContent && (
            <Alert className="border-destructive/40 bg-destructive/10 py-2.5">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <AlertDescription className="text-xs">
                Applying this file will replace your current draft in the editor.
              </AlertDescription>
            </Alert>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span>
              Rule-based parsing runs 100% locally in your browser. Please verify dates and section fields after applying.
            </span>
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" onClick={onConfirm}>
            Apply to Resume
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
