"use client";

import React from "react";
import { Check, Clock, Loader2, AlertCircle } from "lucide-react";
import { APPLICATION_STEPS } from "@/lib/loan/steps";
import { cn, formatTimestamp } from "@/lib/utils";
import type { SaveIndicatorState } from "@/store/useLoanStore";

interface StepProgressBarProps {
  currentStep: number;
  completedSteps: number[];
  completionPercentage: number;
  saveStatus: SaveIndicatorState;
  lastSavedAt: string | null;
  onSelectStep: (stepNumber: number) => void;
}

export function StepProgressBar({
  currentStep,
  completedSteps,
  completionPercentage,
  saveStatus,
  lastSavedAt,
  onSelectStep
}: StepProgressBarProps) {
  const activeMeta = APPLICATION_STEPS.find((s) => s.stepNumber === currentStep);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Step {currentStep} of {APPLICATION_STEPS.length}
          </p>
          <h2 className="font-display text-lg font-bold text-lendora-navy">
            {activeMeta?.title}
          </h2>
          <p className="text-xs text-slate-500">{activeMeta?.description}</p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2 text-xs">
            {saveStatus === "saving" && (
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-lendora-teal" />
                Saving draft...
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <Clock className="h-3.5 w-3.5" />
                Draft saved {lastSavedAt ? `(${formatTimestamp(lastSavedAt)})` : ""}
              </span>
            )}
            {saveStatus === "error" && (
              <span className="inline-flex items-center gap-1.5 text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" />
                Auto-save paused
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Completion</span>
            <span className="font-bold text-lendora-navy">{completionPercentage}%</span>
          </div>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-lendora-teal transition-all duration-300"
          style={{ width: `${Math.max(4, completionPercentage)}%` }}
        />
      </div>

      {/* Clickable step rail */}
      <nav aria-label="Application steps" className="mt-4 overflow-x-auto pb-1">
        <ol className="flex min-w-max items-center gap-1.5">
          {APPLICATION_STEPS.map((step) => {
            const isActive = step.stepNumber === currentStep;
            const isCompleted = completedSteps.includes(step.stepNumber);
            const canNavigate =
              step.stepNumber <= currentStep ||
              isCompleted ||
              step.stepNumber <= (Math.max(0, ...completedSteps) + 1);

            return (
              <li key={step.key}>
                <button
                  type="button"
                  disabled={!canNavigate}
                  onClick={() => onSelectStep(step.stepNumber)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-lendora-navy text-white shadow-xs"
                      : isCompleted
                      ? "bg-lendora-teal-soft text-teal-900 hover:bg-teal-100"
                      : canNavigate
                      ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      : "bg-slate-50 text-slate-400 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold",
                      isActive
                        ? "bg-lendora-teal text-lendora-navy"
                        : isCompleted
                        ? "bg-teal-600 text-white"
                        : "bg-white text-slate-500 border border-slate-200"
                    )}
                  >
                    {isCompleted && !isActive ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      step.stepNumber
                    )}
                  </span>
                  <span>{step.shortTitle}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
