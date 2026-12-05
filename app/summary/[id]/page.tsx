"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Step11PreApprovalSummary } from "@/components/loan/Step11PreApprovalSummary";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function SummaryByIdPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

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

  const application = applications.find((a) => a.id === id);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-lendora-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {!application ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <p className="text-sm text-slate-600">Application summary not found.</p>
              <Link href="/dashboard">
                <Button variant="primary">Go to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Step11PreApprovalSummary application={application} />
        )}
      </div>
    </AppShell>
  );
}
