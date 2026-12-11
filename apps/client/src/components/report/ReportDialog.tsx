import React, { useState } from 'react';
import { CheckCircle2, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import type { ReportReason } from '@/types/chat.types';
import {
  MAX_REPORT_EXPLANATION_LENGTH,
  REPORT_REASON_OPTIONS,
} from '@/utils/constants';
import { validateReportExplanation } from '@/utils/validators';

interface ReportDialogProps {
  disabled?: boolean;
  onSubmitReport: (payload: {
    reason: ReportReason;
    explanation?: string;
  }) => Promise<{ reportId: string; submittedAt: string }>;
}

export function ReportDialog({ disabled = false, onSubmitReport }: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('spam');
  const [explanation, setExplanation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const resetForm = () => {
    setReason('spam');
    setExplanation('');
    setError(null);
    setSubmittedId(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateReportExplanation(explanation);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid explanation.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitReport({
        reason,
        explanation: validation.sanitized,
      });
      setSubmittedId(result.reportId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          data-testid="report-button"
          aria-label="Report stranger"
          title="Report"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-[#8E8E93] transition-colors hover:bg-white/8 hover:text-rose-400 disabled:opacity-40"
        >
          <Flag className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Report</span>
        </button>
      </DialogTrigger>

      <DialogContent data-testid="report-dialog">
        {submittedId ? (
          <div className="space-y-4 py-2 text-center" data-testid="report-success">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-center">Report received</DialogTitle>
              <DialogDescription className="text-center">
                Thank you for helping keep Driftline safe. No chat transcript was uploaded; only
                this report and an opaque incident reference were recorded.
              </DialogDescription>
            </DialogHeader>
            <p className="rounded-lg bg-zinc-100 px-3 py-1.5 font-mono text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              Ref: {submittedId}
            </p>
            <Button type="button" onClick={() => setOpen(false)} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Report safety issue</DialogTitle>
              <DialogDescription>
                Reports are anonymous and automatically expire after 30 days. Chat messages are
                never saved automatically.
              </DialogDescription>
            </DialogHeader>

            <RadioGroup
              value={reason}
              onValueChange={(val) => setReason(val as ReportReason)}
              className="space-y-2"
            >
              {REPORT_REASON_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`reason-${option.value}`}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200/90 p-3 transition-colors hover:bg-zinc-50 has-[[data-state=checked]]:border-teal-500 has-[[data-state=checked]]:bg-teal-50/40 dark:border-zinc-800 dark:hover:bg-zinc-800/40 dark:has-[[data-state=checked]]:border-teal-500/70 dark:has-[[data-state=checked]]:bg-teal-950/30"
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`reason-${option.value}`}
                    className="mt-0.5"
                  />
                  <div className="space-y-0.5">
                    <Label htmlFor={`reason-${option.value}`} className="cursor-pointer">
                      {option.label}
                    </Label>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {option.description}
                    </p>
                  </div>
                </label>
              ))}
            </RadioGroup>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="report-explanation">Additional details (optional)</Label>
                <span className="font-mono text-[11px] text-zinc-400">
                  {explanation.length}/{MAX_REPORT_EXPLANATION_LENGTH}
                </span>
              </div>
              <Textarea
                id="report-explanation"
                value={explanation}
                onChange={(e) =>
                  setExplanation(e.target.value.slice(0, MAX_REPORT_EXPLANATION_LENGTH))
                }
                placeholder="Share brief context if helpful (avoid personal info)..."
                data-testid="report-explanation"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={submitting}
                data-testid="submit-report-btn"
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
