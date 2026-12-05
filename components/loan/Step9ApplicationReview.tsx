"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Edit3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/calculations/emi";
import { validateApplicationCrossStep } from "@/lib/validation/schemas";
import type { LoanApplicationRecord } from "@/types/loan";

interface Step9ApplicationReviewProps {
  application: LoanApplicationRecord;
  onEditStep: (stepNumber: number) => void;
  onBack?: () => void;
  onNext?: () => void;
  standalone?: boolean;
}

function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4 py-1.5 border-b border-slate-100 last:border-0 text-xs">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-lendora-navy sm:text-right">{value || "—"}</dd>
    </div>
  );
}

export function Step9ApplicationReview({
  application,
  onEditStep,
  onBack,
  onNext,
  standalone = false
}: Step9ApplicationReviewProps) {
  const issues = validateApplicationCrossStep(application);
  const canProceed = issues.length === 0;
  const loanType = application.step1.loanType;

  return (
    <div className="space-y-6">
      {issues.length > 0 ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {issues.length} validation item{issues.length > 1 ? "s" : ""} must be resolved before e-signature
            </span>
          </div>
          <ul className="space-y-1 text-xs text-rose-700">
            {issues.map((issue, idx) => (
              <li key={`${issue.stepNumber}-${idx}`} className="flex items-center justify-between gap-2">
                <span>
                  <strong>Step {issue.stepNumber} ({issue.section}):</strong> {issue.message}
                </span>
                <button
                  type="button"
                  onClick={() => onEditStep(issue.stepNumber)}
                  className="shrink-0 font-semibold underline hover:text-rose-900"
                >
                  Fix now
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-2.5 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>
            All required sections and cross-step validations passed. Ready for applicant e-signature.
          </span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* Step 1 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              1. Loan Type &amp; Initial Scope
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(1)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          </div>
          <dl>
            <ReviewRow label="Loan Type" value={<span className="capitalize">{loanType} Loan</span>} />
            <ReviewRow label="Purpose" value={application.step1.loanPurpose} />
            <ReviewRow label="Requested Amount" value={formatINR(application.step1.requestedAmount)} />
            <ReviewRow label="Tenure" value={`${application.step1.loanTenureMonths} months`} />
          </dl>
        </section>

        {/* Step 2 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              2. Personal Details
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(2)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          </div>
          <dl>
            <ReviewRow label="Full Legal Name" value={application.step2.fullName} />
            <ReviewRow label="Date of Birth" value={application.step2.dateOfBirth} />
            <ReviewRow label="Email" value={application.step2.email} />
            <ReviewRow label="Mobile" value={application.step2.mobileNumber} />
            <ReviewRow label="Marital Status" value={<span className="capitalize">{application.step2.maritalStatus}</span>} />
          </dl>
        </section>

        {/* Step 3 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              3. Identity Verification (Simulated)
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(3)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          </div>
          <dl>
            <ReviewRow label="Masked PAN" value={application.step3.panMasked || "Not entered"} />
            <ReviewRow
              label="PAN Status"
              value={
                <Badge variant={application.step3.panStatus === "verified" ? "success" : "warning"}>
                  {application.step3.panStatus}
                </Badge>
              }
            />
            <ReviewRow label="Masked Aadhaar" value={application.step3.aadhaarMasked || "Not entered"} />
            <ReviewRow
              label="Aadhaar Status"
              value={
                <Badge variant={application.step3.aadhaarStatus === "verified" ? "success" : "warning"}>
                  {application.step3.aadhaarStatus}
                </Badge>
              }
            />
          </dl>
        </section>

        {/* Step 4 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              4. Address Details
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(4)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          </div>
          <dl>
            <ReviewRow
              label="Current Address"
              value={
                application.step4.currentAddress.addressLine1
                  ? `${application.step4.currentAddress.addressLine1}, ${application.step4.currentAddress.city}, ${application.step4.currentAddress.state} - ${application.step4.currentAddress.pinCode}`
                  : "Incomplete"
              }
            />
            <ReviewRow
              label="Permanent Address"
              value={
                application.step4.sameAsCurrent
                  ? "Same as current address"
                  : application.step4.permanentAddress.addressLine1
                  ? `${application.step4.permanentAddress.addressLine1}, ${application.step4.permanentAddress.city} - ${application.step4.permanentAddress.pinCode}`
                  : "Incomplete"
              }
            />
          </dl>
        </section>

        {/* Step 5 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              5. {loanType === "personal" ? "Employment" : loanType === "home" ? "Property & Employment" : "Business"} Details
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(5)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          </div>
          {loanType === "personal" && application.step5.personal && (
            <dl>
              <ReviewRow label="Employer" value={application.step5.personal.employerName} />
              <ReviewRow label="Job Title" value={application.step5.personal.jobTitle} />
              <ReviewRow label="Years Employed" value={`${application.step5.personal.yearsEmployed} yrs`} />
              <ReviewRow label="Monthly Salary" value={formatINR(application.step5.personal.monthlySalary)} />
            </dl>
          )}
          {loanType === "home" && application.step5.home && (
            <dl>
              <ReviewRow label="Employer/Business" value={application.step5.home.employerOrBusinessName} />
              <ReviewRow label="Property Location" value={application.step5.home.propertyLocation} />
              <ReviewRow label="Estimated Value" value={formatINR(application.step5.home.propertyEstimatedValue)} />
              <ReviewRow label="Down Payment" value={formatINR(application.step5.home.downPayment)} />
            </dl>
          )}
          {loanType === "business" && application.step5.business && (
            <dl>
              <ReviewRow label="Business Name" value={application.step5.business.businessName} />
              <ReviewRow label="Registration Type" value={application.step5.business.registrationType.replace(/_/g, " ")} />
              <ReviewRow label="Annual Turnover" value={formatINR(application.step5.business.annualTurnover)} />
              <ReviewRow label="Operating Years" value={`${application.step5.business.businessOperatingYears} yrs`} />
            </dl>
          )}
        </section>

        {/* Step 6 & 7 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              6 &amp; 7. Requirements &amp; Financials
            </h3>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => onEditStep(6)}>
                Edit EMI
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEditStep(7)}>
                Edit Income
              </Button>
            </div>
          </div>
          <dl>
            <ReviewRow label="Loan Amount" value={formatINR(application.step6.loanAmount)} />
            <ReviewRow label="Illustrative Rate" value={`${application.step6.illustrativeInterestRate}% p.a.`} />
            <ReviewRow label="Monthly Income" value={formatINR(application.step7.monthlyIncome)} />
            <ReviewRow label="Monthly Expenses" value={formatINR(application.step7.monthlyExpenses)} />
            <ReviewRow label="Existing EMIs" value={formatINR(application.step7.hasExistingLoans ? application.step7.existingEmi : 0)} />
          </dl>
        </section>

        {/* Step 8 */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 md:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-lendora-navy">
              8. Uploaded Documents ({application.documents.length})
            </h3>
            <Button variant="ghost" size="sm" onClick={() => onEditStep(8)}>
              <Edit3 className="h-3.5 w-3.5" />
              Manage Documents
            </Button>
          </div>
          {application.documents.length === 0 ? (
            <p className="text-xs text-slate-500">No documents uploaded yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {application.documents.map((doc) => (
                <Badge key={doc.id} variant={doc.uploadStatus === "uploaded" ? "teal" : "danger"}>
                  {doc.category.replace(/_/g, " ")}: {doc.fileName}
                </Badge>
              ))}
            </div>
          )}
        </section>
      </div>

      {!standalone && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-5">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button type="button" size="lg" disabled={!canProceed} onClick={onNext}>
            Proceed to E-Signature
          </Button>
        </div>
      )}
    </div>
  );
}
