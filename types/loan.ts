export type LoanType = "personal" | "home" | "business";

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "additional_info_required";

export type VerificationStatus =
  | "unverified"
  | "verifying"
  | "verified"
  | "failed";

export type GenderOption = "male" | "female" | "non_binary" | "prefer_not_to_say";
export type MaritalStatusOption = "single" | "married" | "divorced" | "widowed";

export type EmploymentTypeOption =
  | "salaried"
  | "self_employed_professional"
  | "self_employed_business"
  | "other";

export type PropertyTypeOption =
  | "apartment"
  | "independent_house"
  | "villa"
  | "plot_and_construction";

export type BusinessTypeOption =
  | "retail_trade"
  | "manufacturing"
  | "services_it"
  | "healthcare_education"
  | "logistics"
  | "other";

export type BusinessRegistrationTypeOption =
  | "sole_proprietorship"
  | "partnership"
  | "llp"
  | "private_limited"
  | "one_person_company";

export type DocumentCategory =
  | "identity_proof"
  | "address_proof"
  | "income_proof"
  | "bank_statement"
  | "property_document"
  | "business_registration";

export interface Step1LoanTypeData {
  loanType: LoanType;
  loanPurpose: string;
  requestedAmount: number;
  loanTenureMonths: number;
}

export interface Step2PersonalDetailsData {
  fullName: string;
  dateOfBirth: string;
  gender: GenderOption;
  email: string;
  mobileNumber: string;
  maritalStatus: MaritalStatusOption;
}

export interface Step3IdentityVerificationData {
  /** Transient in-memory value only; never written to localStorage or browser logs. */
  panNumber: string;
  /** Transient in-memory value only; never written to localStorage or browser logs. */
  aadhaarNumber: string;
  panMasked: string;
  aadhaarMasked: string;
  panStatus: VerificationStatus;
  aadhaarStatus: VerificationStatus;
  panVerifiedAt?: string;
  aadhaarVerifiedAt?: string;
  panFailureReason?: string;
  aadhaarFailureReason?: string;
}

export interface AddressBlock {
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  pinCode: string;
  city: string;
  state: string;
}

export interface Step4AddressDetailsData {
  currentAddress: AddressBlock;
  sameAsCurrent: boolean;
  permanentAddress: AddressBlock;
  autocompleteProviderUsed?: string;
}

export interface PersonalEmploymentData {
  employmentType: EmploymentTypeOption;
  employerName: string;
  jobTitle: string;
  yearsEmployed: number;
  monthlySalary: number;
}

export interface HomeEmploymentAndPropertyData {
  employmentType: EmploymentTypeOption;
  employerOrBusinessName: string;
  propertyLocation: string;
  propertyType: PropertyTypeOption;
  propertyEstimatedValue: number;
  downPayment: number;
}

export interface BusinessDetailsData {
  businessName: string;
  businessType: BusinessTypeOption;
  registrationType: BusinessRegistrationTypeOption;
  businessRegistrationDate: string;
  annualTurnover: number;
  businessOperatingYears: number;
  businessAddress: string;
}

export interface Step5ConditionalData {
  personal?: PersonalEmploymentData;
  home?: HomeEmploymentAndPropertyData;
  business?: BusinessDetailsData;
}

export interface Step6LoanRequirementsData {
  loanAmount: number;
  loanPurpose: string;
  repaymentTenureMonths: number;
  preferredMonthlyEmi: number;
  illustrativeInterestRate: number;
}

export interface Step7FinancialDetailsData {
  monthlyIncome: number;
  monthlyExpenses: number;
  hasExistingLoans: boolean;
  existingEmi: number;
  otherIncome: number;
  savings: number;
}

export interface ApplicationDocumentItem {
  id: string;
  category: DocumentCategory;
  fileName: string;
  mimeType: "application/pdf" | "image/jpeg" | "image/png";
  originalSizeBytes: number;
  compressedSizeBytes: number;
  uploadProgress: number;
  uploadStatus: "pending" | "uploading" | "uploaded" | "error";
  storageBucket: string;
  storagePath?: string;
  /** Transient browser object URL for current session preview only; never persisted to localStorage. */
  previewUrl?: string;
  uploadedAt: string;
  errorMessage?: string;
}

export interface Step10SignatureData {
  /** Transient PNG data URL in memory / uploaded to private storage when configured. */
  signatureDataUrl: string;
  signatureCaptured: boolean;
  signerName: string;
  consentAccepted: boolean;
  signedAt?: string;
  signatureHash?: string;
}

export interface LoanApplicationRecord {
  id: string;
  referenceId: string;
  userId: string;
  status: ApplicationStatus;
  currentStep: number;
  lastCompletedStep: number;
  completedSteps: number[];
  completionPercentage: number;
  createdAt: string;
  updatedAt: string;
  lastSavedAt: string;
  submittedAt?: string;
  step1: Step1LoanTypeData;
  step2: Step2PersonalDetailsData;
  step3: Step3IdentityVerificationData;
  step4: Step4AddressDetailsData;
  step5: Step5ConditionalData;
  step6: Step6LoanRequirementsData;
  step7: Step7FinancialDetailsData;
  documents: ApplicationDocumentItem[];
  step10: Step10SignatureData;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  mobileNumber?: string;
  preferredLoanType?: LoanType;
  mode: "supabase" | "development";
}

export interface StepMetadata {
  stepNumber: number;
  key: string;
  title: string;
  shortTitle: string;
  description: string;
}
