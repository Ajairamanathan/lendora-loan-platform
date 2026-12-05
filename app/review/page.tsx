"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Step9ApplicationReview } from "@/components/loan/Step9ApplicationReview";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function ReviewPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);

  const applications = useLoanStore((s) => s.applications);
  const activeApplicationId = useLoanStore((s) => s.activeApplicationId);
  const setActiveApplication = useLoanStore((s) => s.setActiveApplication);
  const setCurrentStep = useLoanStore((s) => s.setCurrentStep);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  const activeApp =
    applications.find((a) => a.id === activeApplicationId) || applications[0];

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-lendora-navy">
              Application Review
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Inspect all sections, verify cross-step requirements, and jump directly to any step to edit.
            </p>
          </div>
          {applications.length > 0 && activeApp && (
            <select
              aria-label="Select application to review"
              value={activeApp.id}
              onChange={(e) => setActiveApplication(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-lendora-navy"
            >
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.referenceId} ({app.step1.loanType})
                </option>
              ))}
            </select>
          )}
        </div>

        {!activeApp ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <p className="text-sm text-slate-600">No applications available to review.</p>
              <Link href="/application/new">
                <Button variant="primary">Start New Application</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="space-y-6 p-6">
              <Step9ApplicationReview
                application={activeApp}
                standalone
                onEditStep={(stepNum) => {
                  setCurrentStep(activeApp.id, stepNum);
                  router.push(`/application/${activeApp.id}`);
                }}
              />
              <div className="flex justify-end border-t border-slate-100 pt-4">
                <Link href={`/signature`}>
                  <Button variant="secondary">
                    Continue to E-Signature
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
