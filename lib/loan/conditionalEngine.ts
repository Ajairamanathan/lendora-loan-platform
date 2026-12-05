import {
  ILLUSTRATIVE_DEFAULT_RATES,
  LOAN_LIMITS
} from "@/lib/calculations/emi";
import {
  buildStep1Schema,
  buildStep6Schema,
  businessStep5Schema,
  getRequiredDocumentCategories,
  homeStep5Schema,
  personalStep5Schema,
  step2Schema,
  step4Schema,
  step7Schema,
  step10Schema
} from "@/lib/validation/schemas";
import type {
  LoanApplicationRecord,
  LoanType,
  Step5ConditionalData
} from "@/types/loan";

export const LOAN_TYPE_DEFAULTS: Record<
  LoanType,
  { purpose: string; amount: number; tenureMonths: number; rate: number }
> = {
  personal: {
    purpose: "Medical, travel, or personal consolidation",
    amount: 500000,
    tenureMonths: 36,
    rate: ILLUSTRATIVE_DEFAULT_RATES.personal
  },
  home: {
    purpose: "Residential property purchase",
    amount: 4500000,
    tenureMonths: 240,
    rate: ILLUSTRATIVE_DEFAULT_RATES.home
  },
  business: {
    purpose: "Working capital and equipment expansion",
    amount: 1500000,
    tenureMonths: 48,
    rate: ILLUSTRATIVE_DEFAULT_RATES.business
  }
};

export function createDefaultStep5ForLoanType(
  loanType: LoanType,
  previous?: Step5ConditionalData
): Step5ConditionalData {
  if (loanType === "personal") {
    const preservedEmploymentType =
      previous?.personal?.employmentType ??
      previous?.home?.employmentType ??
      "salaried";
    const preservedEmployer =
      previous?.personal?.employerName ??
      previous?.home?.employerOrBusinessName ??
      "";
    return {
      personal: {
        employmentType: preservedEmploymentType,
        employerName: preservedEmployer,
        jobTitle: previous?.personal?.jobTitle ?? "",
        yearsEmployed: previous?.personal?.yearsEmployed ?? 2,
        monthlySalary: previous?.personal?.monthlySalary ?? 65000
      }
    };
  }

  if (loanType === "home") {
    const preservedEmploymentType =
      previous?.home?.employmentType ??
      previous?.personal?.employmentType ??
      "salaried";
    const preservedEmployerOrBusiness =
      previous?.home?.employerOrBusinessName ??
      previous?.personal?.employerName ??
      previous?.business?.businessName ??
      "";
    return {
      home: {
        employmentType: preservedEmploymentType,
        employerOrBusinessName: preservedEmployerOrBusiness,
        propertyLocation: previous?.home?.propertyLocation ?? "",
        propertyType: previous?.home?.propertyType ?? "apartment",
        propertyEstimatedValue: previous?.home?.propertyEstimatedValue ?? 6500000,
        downPayment: previous?.home?.downPayment ?? 1500000
      }
    };
  }

  return {
    business: {
      businessName:
        previous?.business?.businessName ??
        previous?.home?.employerOrBusinessName ??
        "",
      businessType: previous?.business?.businessType ?? "services_it",
      registrationType:
        previous?.business?.registrationType ?? "private_limited",
      businessRegistrationDate:
        previous?.business?.businessRegistrationDate ?? "",
      annualTurnover: previous?.business?.annualTurnover ?? 3500000,
      businessOperatingYears: previous?.business?.businessOperatingYears ?? 3,
      businessAddress: previous?.business?.businessAddress ?? ""
    }
  };
}

/**
 * Conditional Field Engine:
 * Switches loan type cleanly:
 * - Preserves compatible fields across steps (personal details, identity, address, financial details, compatible employmentType/employer)
 * - Strips irrelevant loan-specific sensitive fields (e.g., property values/addresses or business turnover/registration)
 * - Clamps/updates loan amount, tenure, and illustrative rate if out of bounds
 * - Filters incompatible loan-specific documents if desired or preserves general KYC documents
 * - Revalidates affected steps & recalculates completion percentage
 */
export function applyLoanTypeChange(
  app: LoanApplicationRecord,
  newLoanType: LoanType
): LoanApplicationRecord {
  if (app.step1.loanType === newLoanType) {
    return app;
  }

  const limits = LOAN_LIMITS[newLoanType];
  const defaults = LOAN_TYPE_DEFAULTS[newLoanType];

  const clampedAmount = Math.min(
    limits.maxAmount,
    Math.max(limits.minAmount, app.step1.requestedAmount || defaults.amount)
  );
  const clampedTenure = Math.min(
    limits.maxTenure,
    Math.max(limits.minTenure, app.step1.loanTenureMonths || defaults.tenureMonths)
  );

  // Strip irrelevant Step 5 loan-specific fields while preserving compatible employment info
  const nextStep5 = createDefaultStep5ForLoanType(newLoanType, app.step5);

  // Remove loan-specific documents that do not belong to the new loan type
  const allowedCategories = new Set<string>([
    ...getRequiredDocumentCategories(newLoanType),
    "bank_statement"
  ]);
  const filteredDocuments = app.documents.filter((doc) =>
    allowedCategories.has(doc.category)
  );

  const updated: LoanApplicationRecord = {
    ...app,
    step1: {
      loanType: newLoanType,
      loanPurpose:
        app.step1.loanPurpose && app.step1.loanPurpose !== LOAN_TYPE_DEFAULTS[app.step1.loanType].purpose
          ? app.step1.loanPurpose
          : defaults.purpose,
      requestedAmount: clampedAmount,
      loanTenureMonths: clampedTenure
    },
    step5: nextStep5,
    step6: {
      ...app.step6,
      loanAmount: clampedAmount,
      loanPurpose:
        app.step6.loanPurpose && app.step6.loanPurpose !== LOAN_TYPE_DEFAULTS[app.step1.loanType].purpose
          ? app.step6.loanPurpose
          : defaults.purpose,
      repaymentTenureMonths: clampedTenure,
      illustrativeInterestRate: defaults.rate
    },
    documents: filteredDocuments,
    updatedAt: new Date().toISOString()
  };

  return recalculateApplicationCompletion(updated);
}

export function isStepValid(app: LoanApplicationRecord, stepNumber: number): boolean {
  const loanType = app.step1.loanType;
  switch (stepNumber) {
    case 1:
      return buildStep1Schema().safeParse(app.step1).success;
    case 2:
      return step2Schema.safeParse(app.step2).success;
    case 3:
      return app.step3.panStatus === "verified" && app.step3.aadhaarStatus === "verified";
    case 4:
      return step4Schema.safeParse(app.step4).success;
    case 5:
      if (loanType === "personal") {
        return personalStep5Schema.safeParse(app.step5.personal).success;
      }
      if (loanType === "home") {
        return homeStep5Schema.safeParse(app.step5.home).success;
      }
      return businessStep5Schema.safeParse(app.step5.business).success;
    case 6:
      return buildStep6Schema(loanType).safeParse(app.step6).success;
    case 7:
      return step7Schema.safeParse(app.step7).success;
    case 8: {
      const required = getRequiredDocumentCategories(loanType);
      const uploaded = new Set(
        app.documents
          .filter((d) => d.uploadStatus === "uploaded")
          .map((d) => d.category)
      );
      return required.every((cat) => uploaded.has(cat));
    }
    case 9:
      return [1, 2, 3, 4, 5, 6, 7, 8].every((n) => isStepValid(app, n));
    case 10:
      return step10Schema.safeParse(app.step10).success;
    case 11:
      return app.status !== "draft" || isStepValid(app, 10);
    default:
      return false;
  }
}

export function recalculateApplicationCompletion(
  app: LoanApplicationRecord
): LoanApplicationRecord {
  const validSteps: number[] = [];
  for (let s = 1; s <= 10; s += 1) {
    if (isStepValid(app, s)) {
      validSteps.push(s);
    }
  }
  if (app.status !== "draft" && validSteps.includes(10)) {
    validSteps.push(11);
  }

  const lastCompletedStep = validSteps.length > 0 ? Math.max(...validSteps) : 0;
  const completionPercentage = Math.round((validSteps.length / 11) * 100);

  return {
    ...app,
    completedSteps: validSteps,
    lastCompletedStep,
    completionPercentage
  };
}
