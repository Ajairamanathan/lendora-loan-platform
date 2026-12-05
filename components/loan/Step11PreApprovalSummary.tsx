"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  LayoutDashboard,
  Printer,
  ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  calculateAffordabilitySummary,
  calculateReducingBalanceEmi,
  formatINR
} from "@/lib/calculations/emi";
import { formatTimestamp } from "@/lib/utils";
import type { ApplicationStatus, LoanApplicationRecord } from "@/types/loan";

const STATUS_BADGE_MAP: Record<
  ApplicationStatus,
  { label: string; variant: "default" | "teal" | "success" | "warning" }
> = {
  draft: { label: "Draft", variant: "default" },
  submitted: { label: "Submitted", variant: "teal" },
  under_review: { label: "Under review", variant: "success" },
  additional_info_required: { label: "Additional information required", variant: "warning" }
};

interface Step11PreApprovalSummaryProps {
  application: LoanApplicationRecord;
}

export function Step11PreApprovalSummary({
  application
}: Step11PreApprovalSummaryProps) {
  const emi = calculateReducingBalanceEmi({
    principal: application.step6.loanAmount,
    annualInterestRatePercent: application.step6.illustrativeInterestRate,
    tenureMonths: application.step6.repaymentTenureMonths
  });

  const affordability = calculateAffordabilitySummary({
    monthlyIncome: application.step7.monthlyIncome,
    otherIncome: application.step7.otherIncome,
    monthlyExpenses: application.step7.monthlyExpenses,
    existingEmi: application.step7.hasExistingLoans ? application.step7.existingEmi : 0,
    estimatedNewEmi: emi.monthlyEmi
  });

  const statusMeta = STATUS_BADGE_MAP[application.status];

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-2xl bg-lendora-navy p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-lendora-teal">
              Illustrative Pre-Approval Summary
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Reference ID: {application.referenceId}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Submitted {formatTimestamp(application.submittedAt || application.updatedAt)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={statusMeta.variant} className="px-3 py-1 text-xs">
              {statusMeta.label}
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="border-slate-600 bg-transparent text-white hover:bg-lendora-navy-light hover:text-white print:hidden"
            >
              <Printer className="h-4 w-4" />
              Print Summary
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-lendora-navy-light p-3.5">
            <span className="text-[11px] text-slate-300">Loan Category</span>
            <p className="mt-1 font-display text-base font-semibold capitalize">
              {application.step1.loanType} Loan
            </p>
          </div>
          <div className="rounded-xl bg-lendora-navy-light p-3.5">
            <span className="text-[11px] text-slate-300">Requested Amount</span>
            <p className="mt-1 font-display text-base font-semibold">
              {formatINR(application.step6.loanAmount)}
            </p>
          </div>
          <div className="rounded-xl bg-lendora-navy-light p-3.5">
            <span className="text-[11px] text-slate-300">Requested Tenure</span>
            <p className="mt-1 font-display text-base font-semibold">
              {application.step6.repaymentTenureMonths} months
            </p>
          </div>
          <div className="rounded-xl bg-lendora-navy-light p-3.5">
            <span className="text-[11px] text-slate-300">Illustrative Monthly EMI</span>
            <p className="mt-1 font-display text-base font-semibold text-lendora-teal">
              {formatINR(emi.monthlyEmi)}
            </p>
          </div>
        </div>
      </div>

      {/* Explicit Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p>
          <strong>Illustrative Summary Notice:</strong> This summary reflects applicant-submitted inputs and illustrative reducing-balance calculations ({application.step6.illustrativeInterestRate}% p.a.). It does not promise loan approval, represent a bank underwriting decision, or replace a formal credit bureau assessment.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Income & Affordability */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-lendora-navy">
            Income &amp; Affordability Snapshot (Illustrative)
          </h3>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">Gross Monthly Income</dt>
              <dd className="font-semibold text-lendora-navy">
                {formatINR(affordability.grossMonthlyIncome)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Monthly Living Expenses</dt>
              <dd className="font-semibold text-lendora-navy">
                {formatINR(affordability.monthlyExpenses)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Total Monthly Obligations (Existing + Est. EMI)</dt>
              <dd className="font-semibold text-lendora-navy">
                {formatINR(affordability.totalMonthlyObligations)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Estimated Disposable Surplus</dt>
              <dd className="font-semibold text-emerald-700">
                {formatINR(affordability.disposableMonthlyIncome)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Obligation-to-Income Ratio</dt>
              <dd className="font-semibold text-lendora-navy">
                {affordability.debtToIncomeRatioPercent}% ({affordability.affordabilityBand})
              </dd>
            </div>
          </dl>
        </div>

        {/* Verification Simulation & Signature */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-lendora-navy">
            Verification Simulations &amp; Consent
          </h3>
          <dl className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-lendora-teal" />
                PAN Simulation ({application.step3.panMasked || "N/A"})
              </dt>
              <dd>
                <Badge variant={application.step3.panStatus === "verified" ? "success" : "warning"}>
                  {application.step3.panStatus}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-lendora-teal" />
                Aadhaar Simulation ({application.step3.aadhaarMasked || "N/A"})
              </dt>
              <dd>
                <Badge variant={application.step3.aadhaarStatus === "verified" ? "success" : "warning"}>
                  {application.step3.aadhaarStatus}
                </Badge>
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Signer Intent Captured</dt>
              <dd className="font-semibold text-lendora-navy">
                {application.step10.signatureCaptured
                  ? `Yes (${application.step10.signerName})`
                  : "Pending"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Completion Percentage</dt>
              <dd className="font-semibold text-lendora-navy">
                {application.completionPercentage}%
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Documents Submitted */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-lendora-teal" />
          <h3 className="font-display text-sm font-semibold text-lendora-navy">
            Documents Submitted ({application.documents.length})
          </h3>
        </div>
        {application.documents.length === 0 ? (
          <p className="text-xs text-slate-500">No documents attached.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {application.documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-lendora-bg px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-lendora-navy">
                  {doc.fileName}
                </span>
                <span className="ml-2 flex items-center gap-1 text-emerald-700 shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {doc.category.replace(/_/g, " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap justify-between gap-3 pt-2 print:hidden">
        <Link href="/dashboard">
          <Button variant="outline">
            <LayoutDashboard className="h-4 w-4" />
            Return to Dashboard
          </Button>
        </Link>
        <Link href="/application/new">
          <Button variant="primary">Start Another Application</Button>
        </Link>
      </div>
    </div>
  );
}
