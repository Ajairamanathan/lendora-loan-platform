"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoanApplicationWizard } from "@/components/loan/LoanApplicationWizard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function ApplicationWizardPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);

  const applications = useLoanStore((s) => s.applications);
  const loadApplications = useLoanStore((s) => s.loadApplications);
  const loadedForUserId = useLoanStore((s) => s.loadedForUserId);
  const setActiveApplication = useLoanStore((s) => s.setActiveApplication);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  useEffect(() => {
    if (user?.id && loadedForUserId !== user.id) {
      void loadApplications(user.id);
    }
  }, [user?.id, loadedForUserId, loadApplications]);

  useEffect(() => {
    if (id) {
      setActiveApplication(id);
    }
  }, [id, setActiveApplication]);

  const application = applications.find((a) => a.id === id);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-lendora-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          {application && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-500">
                {application.referenceId}
              </span>
              <Badge variant="navy" className="capitalize">
                {application.step1.loanType} Loan
              </Badge>
            </div>
          )}
        </div>

        {!isInitialized || (user && loadedForUserId !== user.id) ? (
          <div className="flex min-h-[45vh] items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-lendora-teal" />
            Restoring your saved application...
          </div>
        ) : !application ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <h1 className="font-display text-xl font-bold text-lendora-navy">
                Application Draft Not Found
              </h1>
              <p className="text-sm text-slate-600">
                This application may have been deleted or belongs to a different session.
              </p>
              <div className="flex justify-center gap-3">
                <Link href="/dashboard">
                  <Button variant="outline">Go to Dashboard</Button>
                </Link>
                <Link href="/application/new">
                  <Button variant="primary">Start New Application</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <LoanApplicationWizard application={application} />
        )}
      </div>
    </AppShell>
  );
}
