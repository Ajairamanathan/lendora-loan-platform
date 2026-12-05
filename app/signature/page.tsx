"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { Step10ESignature } from "@/components/signature/Step10ESignature";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { validateApplicationCrossStep } from "@/lib/validation/schemas";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";

export default function SignaturePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);

  const applications = useLoanStore((s) => s.applications);
  const activeApplicationId = useLoanStore((s) => s.activeApplicationId);
  const setActiveApplication = useLoanStore((s) => s.setActiveApplication);
  const updateStep10 = useLoanStore((s) => s.updateStep10);
  const submitApplication = useLoanStore((s) => s.submitApplication);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  const activeApp =
    applications.find((a) => a.id === activeApplicationId) || applications[0];

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-lendora-navy">
              Applicant E-Signature &amp; Consent
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Capture your signature, review the acknowledgement statement, and submit your application.
            </p>
          </div>
          {applications.length > 0 && activeApp && (
            <select
              aria-label="Select application to sign"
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
                No loan application selected for e-signature.
              </p>
              <Link href="/application/new">
                <Button variant="primary">Start New Application</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-6">
              <Step10ESignature
                initialData={activeApp.step10}
                onUpdate={(data) => updateStep10(activeApp.id, data)}
                canSubmit={validateApplicationCrossStep(activeApp).length === 0}
                onBack={() => router.push("/review")}
                onSubmitApplication={async () => {
                  const res = await submitApplication(activeApp.id);
                  if (res) {
                    router.push(`/summary/${res.id}`);
                  }
                }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
