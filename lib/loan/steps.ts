import type { StepMetadata } from "@/types/loan";

export const APPLICATION_STEPS: StepMetadata[] = [
  {
    stepNumber: 1,
    key: "loan_type",
    title: "Loan Type",
    shortTitle: "Loan Type",
    description: "Choose Personal, Home, or Business loan and initial parameters"
  },
  {
    stepNumber: 2,
    key: "personal_details",
    title: "Personal Details",
    shortTitle: "Personal",
    description: "Applicant legal name, date of birth, and contact information"
  },
  {
    stepNumber: 3,
    key: "identity_verification",
    title: "Identity Verification",
    shortTitle: "Identity",
    description: "Format checks and simulated PAN & Aadhaar verification"
  },
  {
    stepNumber: 4,
    key: "address_details",
    title: "Address Details",
    shortTitle: "Address",
    description: "Current and permanent residential address with PIN validation"
  },
  {
    stepNumber: 5,
    key: "employment_or_business",
    title: "Employment / Business",
    shortTitle: "Profile",
    description: "Conditional employment, property, or business details"
  },
  {
    stepNumber: 6,
    key: "loan_requirements",
    title: "Loan Requirements",
    shortTitle: "EMI & Terms",
    description: "Interactive tenure, amount, and illustrative EMI calculation"
  },
  {
    stepNumber: 7,
    key: "financial_details",
    title: "Financial Details",
    shortTitle: "Financials",
    description: "Income, expenses, existing EMIs, and illustrative affordability"
  },
  {
    stepNumber: 8,
    key: "document_upload",
    title: "Document Upload",
    shortTitle: "Documents",
    description: "Compressed KYC and financial document upload with previews"
  },
  {
    stepNumber: 9,
    key: "application_review",
    title: "Application Review",
    shortTitle: "Review",
    description: "Cross-step verification and section-by-section inspection"
  },
  {
    stepNumber: 10,
    key: "e_signature",
    title: "E-Signature",
    shortTitle: "E-Sign",
    description: "Draw signature, review consent terms, and submit application"
  },
  {
    stepNumber: 11,
    key: "pre_approval_summary",
    title: "Pre-Approval Summary",
    shortTitle: "Summary",
    description: "Illustrative pre-approval summary and tracking status"
  }
];
