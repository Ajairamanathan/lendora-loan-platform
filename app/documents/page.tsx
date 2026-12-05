"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Step8DocumentUpload } from "@/components/upload/Step8DocumentUpload";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function DocumentsPage() {
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);

  const applications = useLoanStore((s) => s.applications);
  const activeApplicationId = useLoanStore((s) => s.activeApplicationId);
  const setActiveApplication = useLoanStore((s) => s.setActiveApplication);
  const upsertDocument = useLoanStore((s) => s.upsertDocument);
  const removeDocument = useLoanStore((s) => s.removeDocument);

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
              Document Management
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Upload, compress, preview, or replace KYC and financial documents for your applications.
            </p>
          </div>
          {applications.length > 0 && activeApp && (
            <select
              aria-label="Select application for document management"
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
              <p className="text-sm text-slate-600">
                Create a loan application first to attach and manage documents.
              </p>
              <Link href="/application/new">
                <Button variant="primary">Start New Application</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="space-y-6 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="text-xs text-slate-600">
                  Managing documents for{" "}
                  <strong className="text-lendora-navy">{activeApp.referenceId}</strong>{" "}
                  ({activeApp.step1.loanType} loan)
                </div>
                <Link href={`/application/${activeApp.id}`}>
                  <Button variant="outline" size="sm">
                    Open in Wizard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <Step8DocumentUpload
                applicationId={activeApp.id}
                userId={activeApp.userId}
                loanType={activeApp.step1.loanType}
                documents={activeApp.documents}
                onUpsertDocument={(doc) => upsertDocument(activeApp.id, doc)}
                onRemoveDocument={(docId) => removeDocument(activeApp.id, docId)}
                standalone
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
