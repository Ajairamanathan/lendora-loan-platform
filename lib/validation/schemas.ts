import { z } from "zod";
import { LOAN_LIMITS } from "@/lib/calculations/emi";
import type {
  DocumentCategory,
  LoanApplicationRecord,
  LoanType
} from "@/types/loan";

export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const AADHAAR_REGEX = /^\d{12}$/;
export const PIN_CODE_REGEX = /^[1-9]\d{5}$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/;

export function normalizePan(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}

export function normalizeAadhaar(value: string): string {
  return value.replace(/\D/g, "").slice(0, 12);
}

export function maskPan(pan: string): string {
  const clean = normalizePan(pan);
  if (clean.length < 10) return clean ? "•••••" : "";
  return `•••••${clean.slice(5, 9)}${clean.slice(9)}`;
}

export function maskAadhaar(aadhaar: string): string {
  const clean = normalizeAadhaar(aadhaar);
  if (clean.length < 12) return clean ? "XXXX XXXX" : "";
  return `XXXX XXXX ${clean.slice(8, 12)}`;
}

export function formatAadhaarGrouped(aadhaar: string): string {
  const clean = normalizeAadhaar(aadhaar);
  return clean.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function calculateAgeFromDob(dob: string): number {
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return -1;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age;
}

export function buildStep1Schema() {
  return z
    .object({
      loanType: z.enum(["personal", "home", "business"], {
        required_error: "Please select a loan type"
      }),
      loanPurpose: z
        .string()
        .trim()
        .min(3, "Loan purpose must be at least 3 characters")
        .max(120, "Loan purpose cannot exceed 120 characters"),
      requestedAmount: z.coerce
        .number({ invalid_type_error: "Enter a valid loan amount" })
        .positive("Requested amount must be greater than zero"),
      loanTenureMonths: z.coerce
        .number({ invalid_type_error: "Enter a valid tenure in months" })
        .int("Tenure must be a whole number of months")
        .positive("Tenure must be greater than zero")
    })
    .superRefine((data, ctx) => {
      const limits = LOAN_LIMITS[data.loanType];
      if (data.requestedAmount < limits.minAmount || data.requestedAmount > limits.maxAmount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["requestedAmount"],
          message: `For ${data.loanType} loans, amount must be between ₹${limits.minAmount.toLocaleString("en-IN")} and ₹${limits.maxAmount.toLocaleString("en-IN")}`
        });
      }
      if (data.loanTenureMonths < limits.minTenure || data.loanTenureMonths > limits.maxTenure) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["loanTenureMonths"],
          message: `For ${data.loanType} loans, tenure must be between ${limits.minTenure} and ${limits.maxTenure} months`
        });
      }
    });
}

export const step2Schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full legal name is required")
    .max(100, "Name cannot exceed 100 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name can only contain letters, spaces, dots, hyphens, or apostrophes"),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const age = calculateAgeFromDob(val);
      return age >= 21 && age <= 70;
    }, "Applicant must be between 21 and 70 years old"),
  gender: z.enum(["male", "female", "non_binary", "prefer_not_to_say"], {
    required_error: "Please select a gender option"
  }),
  email: z.string().trim().email("Enter a valid email address"),
  mobileNumber: z
    .string()
    .trim()
    .regex(MOBILE_REGEX, "Enter a valid 10-digit Indian mobile number starting with 6-9"),
  maritalStatus: z.enum(["single", "married", "divorced", "widowed"], {
    required_error: "Please select marital status"
  })
});

export const step3InputSchema = z.object({
  panNumber: z
    .string()
    .transform((v) => normalizePan(v))
    .refine((v) => PAN_REGEX.test(v), "Enter a valid 10-character PAN (e.g., ABCDE1234F)"),
  aadhaarNumber: z
    .string()
    .transform((v) => normalizeAadhaar(v))
    .refine((v) => AADHAAR_REGEX.test(v), "Enter a valid 12-digit Aadhaar number")
});

export const addressBlockSchema = z.object({
  addressLine1: z.string().trim().min(5, "Street/building address is required (min 5 chars)"),
  addressLine2: z.string().trim().optional().default(""),
  landmark: z.string().trim().optional().default(""),
  pinCode: z.string().trim().regex(PIN_CODE_REGEX, "Enter a valid 6-digit Indian PIN code"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required")
});

const optionalAddressBlockSchema = z.object({
  addressLine1: z.string().trim().optional().default(""),
  addressLine2: z.string().trim().optional().default(""),
  landmark: z.string().trim().optional().default(""),
  pinCode: z.string().trim().optional().default(""),
  city: z.string().trim().optional().default(""),
  state: z.string().trim().optional().default("")
});

export const step4Schema = z
  .object({
    currentAddress: addressBlockSchema,
    sameAsCurrent: z.boolean(),
    permanentAddress: optionalAddressBlockSchema,
    autocompleteProviderUsed: z.string().optional()
  })
  .superRefine((data, ctx) => {
    if (!data.sameAsCurrent) {
      const parsed = addressBlockSchema.safeParse(data.permanentAddress);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          ctx.addIssue({
            ...issue,
            path: ["permanentAddress", ...issue.path]
          });
        }
      }
    }
  });

export const personalStep5Schema = z.object({
  employmentType: z.enum([
    "salaried",
    "self_employed_professional",
    "self_employed_business",
    "other"
  ]),
  employerName: z.string().trim().min(2, "Employer name is required"),
  jobTitle: z.string().trim().min(2, "Job title / designation is required"),
  yearsEmployed: z.coerce
    .number({ invalid_type_error: "Enter years employed" })
    .min(0, "Years employed cannot be negative")
    .max(50, "Years employed cannot exceed 50"),
  monthlySalary: z.coerce
    .number({ invalid_type_error: "Enter monthly salary" })
    .min(10000, "Minimum monthly salary must be at least ₹10,000")
});

export const homeStep5Schema = z
  .object({
    employmentType: z.enum([
      "salaried",
      "self_employed_professional",
      "self_employed_business",
      "other"
    ]),
    employerOrBusinessName: z
      .string()
      .trim()
      .min(2, "Employer or business name is required"),
    propertyLocation: z.string().trim().min(3, "Property location / city is required"),
    propertyType: z.enum([
      "apartment",
      "independent_house",
      "villa",
      "plot_and_construction"
    ]),
    propertyEstimatedValue: z.coerce
      .number({ invalid_type_error: "Enter estimated property value" })
      .min(500000, "Estimated property value must be at least ₹5,00,000"),
    downPayment: z.coerce
      .number({ invalid_type_error: "Enter down payment amount" })
      .min(0, "Down payment cannot be negative")
  })
  .superRefine((data, ctx) => {
    if (data.downPayment >= data.propertyEstimatedValue) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["downPayment"],
        message: "Down payment must be less than the estimated property value"
      });
    }
  });

export const businessStep5Schema = z.object({
  businessName: z.string().trim().min(2, "Registered business name is required"),
  businessType: z.enum([
    "retail_trade",
    "manufacturing",
    "services_it",
    "healthcare_education",
    "logistics",
    "other"
  ]),
  registrationType: z.enum([
    "sole_proprietorship",
    "partnership",
    "llp",
    "private_limited",
    "one_person_company"
  ]),
  businessRegistrationDate: z
    .string()
    .min(1, "Business registration date is required")
    .refine((val) => {
      const dt = new Date(val);
      return !Number.isNaN(dt.getTime()) && dt <= new Date();
    }, "Registration date cannot be in the future"),
  annualTurnover: z.coerce
    .number({ invalid_type_error: "Enter annual turnover" })
    .min(100000, "Annual turnover must be at least ₹1,00,000"),
  businessOperatingYears: z.coerce
    .number({ invalid_type_error: "Enter operating years" })
    .min(0, "Operating years cannot be negative")
    .max(100, "Operating years cannot exceed 100"),
  businessAddress: z.string().trim().min(5, "Business address is required (min 5 chars)")
});

export function buildStep6Schema(loanType: LoanType) {
  const limits = LOAN_LIMITS[loanType];
  return z.object({
    loanAmount: z.coerce
      .number({ invalid_type_error: "Enter a valid loan amount" })
      .min(
        limits.minAmount,
        `Minimum amount for ${loanType} loan is ₹${limits.minAmount.toLocaleString("en-IN")}`
      )
      .max(
        limits.maxAmount,
        `Maximum amount for ${loanType} loan is ₹${limits.maxAmount.toLocaleString("en-IN")}`
      ),
    loanPurpose: z
      .string()
      .trim()
      .min(3, "Loan purpose is required")
      .max(120, "Loan purpose cannot exceed 120 characters"),
    repaymentTenureMonths: z.coerce
      .number({ invalid_type_error: "Enter valid tenure" })
      .int("Tenure must be whole months")
      .min(limits.minTenure, `Minimum tenure is ${limits.minTenure} months`)
      .max(limits.maxTenure, `Maximum tenure is ${limits.maxTenure} months`),
    preferredMonthlyEmi: z.coerce
      .number({ invalid_type_error: "Enter preferred monthly EMI" })
      .min(500, "Preferred monthly EMI must be at least ₹500"),
    illustrativeInterestRate: z.coerce
      .number({ invalid_type_error: "Enter illustrative rate" })
      .min(0, "Rate cannot be negative")
      .max(36, "Illustrative rate cannot exceed 36% p.a.")
  });
}

export const step7Schema = z
  .object({
    monthlyIncome: z.coerce
      .number({ invalid_type_error: "Enter monthly income" })
      .min(5000, "Monthly income must be at least ₹5,000"),
    monthlyExpenses: z.coerce
      .number({ invalid_type_error: "Enter monthly expenses" })
      .min(0, "Monthly expenses cannot be negative"),
    hasExistingLoans: z.boolean(),
    existingEmi: z.coerce
      .number({ invalid_type_error: "Enter existing EMI" })
      .min(0, "Existing EMI cannot be negative"),
    otherIncome: z.coerce
      .number({ invalid_type_error: "Enter other income" })
      .min(0, "Other income cannot be negative"),
    savings: z.coerce
      .number({ invalid_type_error: "Enter savings" })
      .min(0, "Savings cannot be negative")
  })
  .superRefine((data, ctx) => {
    if (data.hasExistingLoans && data.existingEmi <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["existingEmi"],
        message: "Enter your existing monthly EMI (> ₹0) when existing loans are selected"
      });
    }
  });

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png"
] as const;

export const MAX_ORIGINAL_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_UPLOAD_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateDocumentFileMeta(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  if (
    !ALLOWED_DOCUMENT_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: `${file.name}: Unsupported file format. Only PDF, JPG, JPEG, and PNG are allowed.`
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: `${file.name}: File appears empty.`
    };
  }
  if (file.size > MAX_ORIGINAL_DOCUMENT_BYTES) {
    return {
      valid: false,
      error: `${file.name}: File exceeds the 10 MB maximum size limit.`
    };
  }
  if (file.type === "application/pdf" && file.size > MAX_UPLOAD_DOCUMENT_BYTES) {
    return {
      valid: false,
      error: `${file.name}: PDF files must be 5 MB or smaller.`
    };
  }
  return { valid: true };
}

export function getRequiredDocumentCategories(loanType: LoanType): DocumentCategory[] {
  const base: DocumentCategory[] = ["identity_proof", "address_proof", "income_proof"];
  if (loanType === "home") {
    return [...base, "property_document"];
  }
  if (loanType === "business") {
    return [...base, "business_registration"];
  }
  return base;
}

export const step10Schema = z.object({
  signatureCaptured: z.literal(true, {
    errorMap: () => ({ message: "Please draw and confirm your signature before continuing" })
  }),
  signatureDataUrl: z
    .string()
    .startsWith("data:image/png;base64,", "Captured signature must be a valid PNG image"),
  signerName: z.string().trim().min(2, "Signer full name is required"),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "You must acknowledge the application consent and simulation notice"
    })
  })
});

export interface CrossStepValidationIssue {
  stepNumber: number;
  section: string;
  message: string;
}

export function validateApplicationCrossStep(
  app: LoanApplicationRecord
): CrossStepValidationIssue[] {
  const issues: CrossStepValidationIssue[] = [];
  const loanType = app.step1.loanType;

  const s1 = buildStep1Schema().safeParse(app.step1);
  if (!s1.success) {
    s1.error.issues.forEach((i) =>
      issues.push({ stepNumber: 1, section: "Loan Type", message: i.message })
    );
  }

  const s2 = step2Schema.safeParse(app.step2);
  if (!s2.success) {
    s2.error.issues.forEach((i) =>
      issues.push({ stepNumber: 2, section: "Personal Details", message: i.message })
    );
  }

  if (app.step3.panStatus !== "verified") {
    issues.push({
      stepNumber: 3,
      section: "Identity Verification",
      message: "Simulated PAN verification must be completed"
    });
  }
  if (app.step3.aadhaarStatus !== "verified") {
    issues.push({
      stepNumber: 3,
      section: "Identity Verification",
      message: "Simulated Aadhaar verification must be completed"
    });
  }

  const s4 = step4Schema.safeParse(app.step4);
  if (!s4.success) {
    s4.error.issues.forEach((i) =>
      issues.push({ stepNumber: 4, section: "Address Details", message: i.message })
    );
  }

  if (loanType === "personal") {
    const s5 = personalStep5Schema.safeParse(app.step5.personal);
    if (!s5.success) {
      s5.error.issues.forEach((i) =>
        issues.push({ stepNumber: 5, section: "Employment Details", message: i.message })
      );
    }
  } else if (loanType === "home") {
    const s5 = homeStep5Schema.safeParse(app.step5.home);
    if (!s5.success) {
      s5.error.issues.forEach((i) =>
        issues.push({ stepNumber: 5, section: "Property & Employment", message: i.message })
      );
    } else {
      const maxLoanAllowed = s5.data.propertyEstimatedValue - s5.data.downPayment;
      if (app.step6.loanAmount > maxLoanAllowed) {
        issues.push({
          stepNumber: 6,
          section: "Loan Requirements",
          message: `Requested home loan (₹${app.step6.loanAmount.toLocaleString("en-IN")}) exceeds property value minus down payment (₹${maxLoanAllowed.toLocaleString("en-IN")})`
        });
      }
    }
  } else if (loanType === "business") {
    const s5 = businessStep5Schema.safeParse(app.step5.business);
    if (!s5.success) {
      s5.error.issues.forEach((i) =>
        issues.push({ stepNumber: 5, section: "Business Details", message: i.message })
      );
    }
  }

  const s6 = buildStep6Schema(loanType).safeParse(app.step6);
  if (!s6.success) {
    s6.error.issues.forEach((i) =>
      issues.push({ stepNumber: 6, section: "Loan Requirements", message: i.message })
    );
  }

  const s7 = step7Schema.safeParse(app.step7);
  if (!s7.success) {
    s7.error.issues.forEach((i) =>
      issues.push({ stepNumber: 7, section: "Financial Details", message: i.message })
    );
  }

  const requiredDocs = getRequiredDocumentCategories(loanType);
  const uploadedCategories = new Set(
    app.documents
      .filter((doc) => doc.uploadStatus === "uploaded")
      .map((doc) => doc.category)
  );
  for (const cat of requiredDocs) {
    if (!uploadedCategories.has(cat)) {
      issues.push({
        stepNumber: 8,
        section: "Documents",
        message: `Missing required document: ${cat.replace(/_/g, " ")}`
      });
    }
  }

  return issues;
}
