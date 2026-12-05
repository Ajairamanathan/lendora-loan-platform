"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  FileText,
  FolderCheck,
  PlusCircle,
  Trash2
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { calculateReducingBalanceEmi, formatINR } from "@/lib/calculations/emi";
import { formatTimestamp } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useLoanStore } from "@/store/useLoanStore";
import type { ApplicationStatus, LoanType } from "@/types/loan";

const STATUS_BADGE: Record<
  ApplicationStatus,
  { label: string; variant: "default" | "teal" | "success" | "warning" }
> = {
  draft: { label: "Draft", variant: "default" },
  submitted: { label: "Submitted", variant: "teal" },
  under_review: { label: "Under review", variant: "success" },
  additional_info_required: { label: "Action needed", variant: "warning" }
};

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const signInDevDemo = useAuthStore((s) => s.signInDevDemo);

  const applications = useLoanStore((s) => s.applications);
  const loadApplications = useLoanStore((s) => s.loadApplications);
  const createApplication = useLoanStore((s) => s.createApplication);
  const deleteDraft = useLoanStore((s) => s.deleteDraft);

  const [filterType, setFilterType] = useState<"all" | LoanType>("all");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (isInitialized && !user && mode === "development") {
      signInDevDemo();
    }
  }, [isInitialized, user, mode, signInDevDemo]);

  useEffect(() => {
    if (user?.id) {
      void loadApplications(user.id);
    }
  }, [user?.id, loadApplications]);

  const handleStartNew = (loanType: LoanType = "personal") => {
    const effectiveUserId = user?.id || "dev-user-001";
    const created = createApplication({
      userId: effectiveUserId,
      loanType,
      fullName: user?.fullName,
      email: user?.email,
      mobileNumber: user?.mobileNumber
    });
    router.push(`/application/${created.id}`);
  };

  const filtered =
    filterType === "all"
      ? applications
      : applications.filter((a) => a.step1.loanType === filterType);

  const draftCount = applications.filter((a) => a.status === "draft").length;
  const submittedCount = applications.filter((a) => a.status !== "draft").length;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-lendora-navy sm:text-3xl">
              Loan Application Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Resume saved drafts, track completion progress, or start a new Personal, Home, or Business loan.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={() => handleStartNew("personal")}>
              <PlusCircle className="h-4 w-4" />
              New Loan Application
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-slate-500">Total Applications</span>
              <p className="mt-1 font-display text-2xl font-bold text-lendora-navy">
                {applications.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-slate-500">Active Drafts</span>
              <p className="mt-1 font-display text-2xl font-bold text-lendora-navy">
                {draftCount}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-slate-500">Submitted Summaries</span>
              <p className="mt-1 font-display text-2xl font-bold text-teal-700">
                {submittedCount}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["all", "personal", "home", "business"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  filterType === t
                    ? "bg-lendora-navy text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t === "all" ? "All Loan Types" : `${t} Loan`}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleStartNew("home")}>
              + Home Loan
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleStartNew("business")}>
              + Business Loan
            </Button>
          </div>
        </div>

        {/* Applications List */}
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lendora-teal-soft text-lendora-navy">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-lendora-navy">
                  No loan applications found
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Create a new Personal, Home, or Business loan application to get started.
                </p>
              </div>
              <Button variant="primary" onClick={() => handleStartNew("personal")}>
                <PlusCircle className="h-4 w-4" />
                Create First Application
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filtered.map((app) => {
              const badge = STATUS_BADGE[app.status];
              const emi = calculateReducingBalanceEmi({
                principal: app.step6.loanAmount,
                annualInterestRatePercent: app.step6.illustrativeInterestRate,
                tenureMonths: app.step6.repaymentTenureMonths
              });

              return (
                <Card key={app.id} className="transition-shadow hover:shadow-elevated">
                  <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          {app.referenceId}
                        </span>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                        <Badge variant="navy" className="capitalize">
                          {app.step1.loanType} Loan
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                        <h3 className="font-display text-lg font-bold text-lendora-navy">
                          {formatINR(app.step6.loanAmount)}
                        </h3>
                        <span className="text-xs text-slate-600">
                          {app.step6.repaymentTenureMonths} months • Illustrative EMI{" "}
                          <strong>{formatINR(emi.monthlyEmi)}/mo</strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Saved {formatTimestamp(app.lastSavedAt)}
                        </span>
                        <span>
                          Step {app.currentStep} of 11 •{" "}
                          <strong className="text-lendora-navy">
                            {app.completionPercentage}% complete
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <FolderCheck className="h-3.5 w-3.5" />
                          {app.documents.length} document{app.documents.length === 1 ? "" : "s"}
                        </span>
                      </div>

                      <div className="h-1.5 max-w-md overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-lendora-teal"
                          style={{ width: `${Math.max(5, app.completionPercentage)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {app.status === "draft" ? (
                        <>
                          <Link href={`/application/${app.id}`}>
                            <Button variant="primary" size="sm">
                              Resume Application
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete draft ${app.referenceId}`}
                            onClick={() => setDeleteTargetId(app.id)}
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Link href={`/summary/${app.id}`}>
                          <Button variant="secondary" size="sm">
                            View Summary
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Delete Draft Application?"
        description="This removes the saved local draft from your dashboard. Submitted applications are preserved."
        confirmLabel="Delete Draft"
        variant="danger"
        onConfirm={() => {
          if (deleteTargetId) {
            deleteDraft(deleteTargetId);
          }
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </AppShell>
  );
}
