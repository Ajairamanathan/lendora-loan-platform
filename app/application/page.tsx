"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { formatINR } from "@/lib/calculations/emi";
import { formatTimestamp } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function ApplicationHubPage() {
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);
  const applications = useLoanStore((s) => s.applications);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  const drafts = applications.filter((a) => a.status === "draft");

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-lendora-navy">
              Resume or Start Loan Application
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Select an in-progress draft below or start a new loan application.
            </p>
          </div>
          <Link href="/application/new">
            <Button variant="secondary">
              <PlusCircle className="h-4 w-4" />
              New Application
            </Button>
          </Link>
        </div>

        {drafts.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                You have no incomplete draft applications right now.
              </p>
              <Link href="/application/new">
                <Button variant="primary">Start a New Loan Application</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {drafts.map((draft) => (
              <Card key={draft.id}>
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">
                        {draft.referenceId}
                      </span>
                      <Badge variant="teal" className="capitalize">
                        {draft.step1.loanType} Loan
                      </Badge>
                    </div>
                    <p className="font-display text-base font-semibold text-lendora-navy">
                      {formatINR(draft.step6.loanAmount)} • Step {draft.currentStep} of 11 ({draft.completionPercentage}%)
                    </p>
                    <p className="text-xs text-slate-500">
                      Last saved: {formatTimestamp(draft.lastSavedAt)}
                    </p>
                  </div>
                  <Link href={`/application/${draft.id}`}>
                    <Button variant="primary" size="sm">
                      Resume Step {draft.currentStep}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
