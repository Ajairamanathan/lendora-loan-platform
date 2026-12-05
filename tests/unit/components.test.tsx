import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Step5ConditionalForm } from "@/components/forms/Step5ConditionalForm";
import { Step9ApplicationReview } from "@/components/loan/Step9ApplicationReview";
import { Step8DocumentUpload } from "@/components/upload/Step8DocumentUpload";
import { createEmptyLoanApplication } from "@/store/useLoanStore";

describe("UI Components — Conditional Fields, Upload Preview & Review", () => {
  it("renders loan-specific Step 5 fields for Personal, Home, and Business loans", () => {
    const noop = vi.fn();

    const { rerender } = render(
      <Step5ConditionalForm
        loanType="personal"
        initialData={{}}
        onAutoSave={noop}
        onBack={noop}
        onNext={noop}
      />
    );
    expect(screen.getByLabelText(/Employer Name/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Property Location/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Registered Business Name/i)).not.toBeInTheDocument();

    rerender(
      <Step5ConditionalForm
        loanType="home"
        initialData={{}}
        onAutoSave={noop}
        onBack={noop}
        onNext={noop}
      />
    );
    expect(screen.getByLabelText(/Property Location/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Planned Down Payment/i)).toBeInTheDocument();

    rerender(
      <Step5ConditionalForm
        loanType="business"
        initialData={{}}
        onAutoSave={noop}
        onBack={noop}
        onNext={noop}
      />
    );
    expect(screen.getByLabelText(/Registered Business Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Annual Turnover/i)).toBeInTheDocument();
  });

  it("opens document preview modal and supports document removal", () => {
    const onRemove = vi.fn();
    render(
      <Step8DocumentUpload
        applicationId="app-1"
        userId="user-1"
        loanType="personal"
        documents={[
          {
            id: "doc-img-1",
            category: "identity_proof",
            fileName: "pan-sample.png",
            mimeType: "image/png",
            originalSizeBytes: 100000,
            compressedSizeBytes: 40000,
            uploadProgress: 100,
            uploadStatus: "uploaded",
            storageBucket: "loan-documents",
            previewUrl: "blob:mock-preview-url",
            uploadedAt: new Date().toISOString()
          }
        ]}
        onUpsertDocument={vi.fn()}
        onRemoveDocument={onRemove}
        standalone
      />
    );

    expect(screen.getByText("pan-sample.png")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Preview/i }));
    expect(screen.getByRole("dialog", { name: /Document preview/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Close preview/i }));

    fireEvent.click(screen.getByRole("button", { name: /Remove pan-sample.png/i }));
    expect(onRemove).toHaveBeenCalledWith("doc-img-1");
  });

  it("shows missing items in Step 9 Review and triggers section edit callbacks", () => {
    const app = createEmptyLoanApplication({ userId: "u1", loanType: "personal" });
    const onEditStep = vi.fn();

    render(
      <Step9ApplicationReview
        application={app}
        onEditStep={onEditStep}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Proceed to E-Signature/i })
    ).toBeDisabled();

    const editButtons = screen.getAllByRole("button", { name: /Edit/i });
    fireEvent.click(editButtons[0]);
    expect(onEditStep).toHaveBeenCalledWith(1);
  });
});
