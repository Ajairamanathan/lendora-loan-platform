"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { Step1LoanTypeForm } from "@/components/forms/Step1LoanTypeForm";
import { Step2PersonalDetailsForm } from "@/components/forms/Step2PersonalDetailsForm";
import { Step3IdentityVerificationForm } from "@/components/forms/Step3IdentityVerificationForm";
import { Step4AddressDetailsForm } from "@/components/forms/Step4AddressDetailsForm";
import { Step5ConditionalForm } from "@/components/forms/Step5ConditionalForm";
import { Step6LoanRequirementsForm } from "@/components/forms/Step6LoanRequirementsForm";
import { Step7FinancialDetailsForm } from "@/components/forms/Step7FinancialDetailsForm";
import { Step9ApplicationReview } from "@/components/loan/Step9ApplicationReview";
import { Step11PreApprovalSummary } from "@/components/loan/Step11PreApprovalSummary";
import { StepProgressBar } from "@/components/loan/StepProgressBar";
import { Card, CardContent } from "@/components/ui/Card";
import { validateApplicationCrossStep } from "@/lib/validation/schemas";
import { useLoanStore } from "@/store/useLoanStore";
import type { LoanApplicationRecord } from "@/types/loan";

const Step8DocumentUpload = dynamic(
  () =>
    import("@/components/upload/Step8DocumentUpload").then(
      (mod) => mod.Step8DocumentUpload
    ),
  {
    loading: () => (
      <div className="flex items-center justify-center py-12 text-sm text-slate-500 gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-lendora-teal" />
        Loading document uploader...
      </div>
    )
  }
);

const Step10ESignature = dynamic(
  () =>
    import("@/components/signature/Step10ESignature").then(
      (mod) => mod.Step10ESignature
    ),
  {
    loading: () => (
      <div className="flex items-center justify-center py-12 text-sm text-slate-500 gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-lendora-teal" />
        Loading e-signature canvas...
      </div>
    )
  }
);

interface LoanApplicationWizardProps {
  application: LoanApplicationRecord;
}

export function LoanApplicationWizard({ application }: LoanApplicationWizardProps) {
  const saveStatus = useLoanStore((s) => s.saveStatus);
  const lastSavedAt = useLoanStore((s) => s.lastSavedAt);
  const setCurrentStep = useLoanStore((s) => s.setCurrentStep);
  const changeLoanType = useLoanStore((s) => s.changeLoanType);
  const updateStep1 = useLoanStore((s) => s.updateStep1);
  const updateStep2 = useLoanStore((s) => s.updateStep2);
  const updateStep3 = useLoanStore((s) => s.updateStep3);
  const updateStep4 = useLoanStore((s) => s.updateStep4);
  const updateStep5 = useLoanStore((s) => s.updateStep5);
  const updateStep6 = useLoanStore((s) => s.updateStep6);
  const updateStep7 = useLoanStore((s) => s.updateStep7);
  const upsertDocument = useLoanStore((s) => s.upsertDocument);
  const removeDocument = useLoanStore((s) => s.removeDocument);
  const updateStep10 = useLoanStore((s) => s.updateStep10);
  const submitApplication = useLoanStore((s) => s.submitApplication);

  const step = application.currentStep;
  const crossStepIssues = validateApplicationCrossStep(application);

  return (
    <div className="space-y-6">
      <StepProgressBar
        currentStep={step}
        completedSteps={application.completedSteps}
        completionPercentage={application.completionPercentage}
        saveStatus={saveStatus}
        lastSavedAt={lastSavedAt || application.lastSavedAt}
        onSelectStep={(target) => setCurrentStep(application.id, target)}
      />

      <Card>
        <CardContent className="p-5 sm:p-7">
          {step === 1 && (
            <Step1LoanTypeForm
              key={application.id}
              initialData={application.step1}
              onChangeLoanType={(loanType) => changeLoanType(application.id, loanType)}
              onAutoSave={(data) => updateStep1(application.id, data)}
              onNext={(data) => {
                updateStep1(application.id, data);
                setCurrentStep(application.id, 2);
              }}
            />
          )}

          {step === 2 && (
            <Step2PersonalDetailsForm
              key={application.id}
              initialData={application.step2}
              onAutoSave={(data) => updateStep2(application.id, data)}
              onBack={() => setCurrentStep(application.id, 1)}
              onNext={(data) => {
                updateStep2(application.id, data);
                setCurrentStep(application.id, 3);
              }}
            />
          )}

          {step === 3 && (
            <Step3IdentityVerificationForm
              key={application.id}
              initialData={application.step3}
              onUpdate={(data) => updateStep3(application.id, data)}
              onBack={() => setCurrentStep(application.id, 2)}
              onNext={() => setCurrentStep(application.id, 4)}
            />
          )}

          {step === 4 && (
            <Step4AddressDetailsForm
              key={application.id}
              initialData={application.step4}
              onAutoSave={(data) => updateStep4(application.id, data)}
              onBack={() => setCurrentStep(application.id, 3)}
              onNext={(data) => {
                updateStep4(application.id, data);
                setCurrentStep(application.id, 5);
              }}
            />
          )}

          {step === 5 && (
            <Step5ConditionalForm
              key={`${application.id}-${application.step1.loanType}`}
              loanType={application.step1.loanType}
              initialData={application.step5}
              onAutoSave={(data) => updateStep5(application.id, data)}
              onBack={() => setCurrentStep(application.id, 4)}
              onNext={(data) => {
                updateStep5(application.id, data);
                setCurrentStep(application.id, 6);
              }}
            />
          )}

          {step === 6 && (
            <Step6LoanRequirementsForm
              key={`${application.id}-${application.step1.loanType}`}
              loanType={application.step1.loanType}
              initialData={application.step6}
              onAutoSave={(data) => updateStep6(application.id, data)}
              onBack={() => setCurrentStep(application.id, 5)}
              onNext={(data) => {
                updateStep6(application.id, data);
                setCurrentStep(application.id, 7);
              }}
            />
          )}

          {step === 7 && (
            <Step7FinancialDetailsForm
              key={application.id}
              initialData={application.step7}
              step6Data={application.step6}
              onAutoSave={(data) => updateStep7(application.id, data)}
              onBack={() => setCurrentStep(application.id, 6)}
              onNext={(data) => {
                updateStep7(application.id, data);
                setCurrentStep(application.id, 8);
              }}
            />
          )}

          {step === 8 && (
            <Step8DocumentUpload
              applicationId={application.id}
              userId={application.userId}
              loanType={application.step1.loanType}
              documents={application.documents}
              onUpsertDocument={(doc) => upsertDocument(application.id, doc)}
              onRemoveDocument={(docId) => removeDocument(application.id, docId)}
              onBack={() => setCurrentStep(application.id, 7)}
              onNext={() => setCurrentStep(application.id, 9)}
            />
          )}

          {step === 9 && (
            <Step9ApplicationReview
              application={application}
              onEditStep={(target) => setCurrentStep(application.id, target)}
              onBack={() => setCurrentStep(application.id, 8)}
              onNext={() => setCurrentStep(application.id, 10)}
            />
          )}

          {step === 10 && (
            <Step10ESignature
              initialData={application.step10}
              onUpdate={(data) => updateStep10(application.id, data)}
              canSubmit={crossStepIssues.length === 0}
              onBack={() => setCurrentStep(application.id, 9)}
              onSubmitApplication={async () => {
                await submitApplication(application.id);
              }}
            />
          )}

          {step === 11 && <Step11PreApprovalSummary application={application} />}
        </CardContent>
      </Card>
    </div>
  );
}
