import { describe, expect, it } from "vitest";
import { applyLoanTypeChange } from "@/lib/loan/conditionalEngine";
import {
  AADHAAR_REGEX,
  PAN_REGEX,
  maskAadhaar,
  maskPan,
  normalizeAadhaar,
  normalizePan,
  step2Schema,
  step4Schema,
  step7Schema,
  validateApplicationCrossStep,
  validateDocumentFileMeta
} from "@/lib/validation/schemas";
import { createEmptyLoanApplication } from "@/store/useLoanStore";

describe("Validation Schemas & Conditional Field Engine", () => {
  it("validates PAN format and masks PAN values", () => {
    expect(PAN_REGEX.test("ABCDE1234F")).toBe(true);
    expect(PAN_REGEX.test("12345ABCDE")).toBe(false);
    expect(normalizePan("abcde1234f")).toBe("ABCDE1234F");
    expect(maskPan("ABCDE1234F")).toBe("•••••1234F");
  });

  it("validates Aadhaar format and masks Aadhaar values", () => {
    expect(AADHAAR_REGEX.test("123456789012")).toBe(true);
    expect(AADHAAR_REGEX.test("12345")).toBe(false);
    expect(normalizeAadhaar("1234-5678-9012")).toBe("123456789012");
    expect(maskAadhaar("123456789012")).toBe("XXXX XXXX 9012");
  });

  it("validates personal details including age 21-70, email, and Indian mobile", () => {
    const valid = step2Schema.safeParse({
      fullName: "Aarav Mehta",
      dateOfBirth: "1992-05-14",
      gender: "male",
      email: "aarav@example.com",
      mobileNumber: "9876543210",
      maritalStatus: "single"
    });
    expect(valid.success).toBe(true);

    const underage = step2Schema.safeParse({
      fullName: "Young Applicant",
      dateOfBirth: "2012-01-01",
      gender: "female",
      email: "bad-email",
      mobileNumber: "12345",
      maritalStatus: "single"
    });
    expect(underage.success).toBe(false);
  });

  it("validates dependent permanent address when sameAsCurrent is false", () => {
    const missingPerm = step4Schema.safeParse({
      currentAddress: {
        addressLine1: "100 Feet Road Indiranagar",
        addressLine2: "",
        landmark: "",
        pinCode: "560038",
        city: "Bengaluru",
        state: "Karnataka"
      },
      sameAsCurrent: false,
      permanentAddress: {
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        pinCode: "",
        city: "",
        state: ""
      }
    });
    expect(missingPerm.success).toBe(false);

    const sameAsCurrent = step4Schema.safeParse({
      currentAddress: {
        addressLine1: "100 Feet Road Indiranagar",
        addressLine2: "",
        landmark: "",
        pinCode: "560038",
        city: "Bengaluru",
        state: "Karnataka"
      },
      sameAsCurrent: true,
      permanentAddress: {
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        pinCode: "",
        city: "",
        state: ""
      }
    });
    expect(sameAsCurrent.success).toBe(true);
  });

  it("requires existing EMI > 0 when hasExistingLoans is true", () => {
    const invalid = step7Schema.safeParse({
      monthlyIncome: 75000,
      monthlyExpenses: 20000,
      hasExistingLoans: true,
      existingEmi: 0,
      otherIncome: 0,
      savings: 100000
    });
    expect(invalid.success).toBe(false);
  });

  it("switches loan types cleanly, preserving compatible fields and stripping irrelevant fields", () => {
    const app = createEmptyLoanApplication({
      userId: "u1",
      loanType: "personal",
      fullName: "Aarav Mehta",
      email: "aarav@example.com"
    });

    app.step5 = {
      personal: {
        employmentType: "salaried",
        employerName: "Acme Corp",
        jobTitle: "Engineer",
        yearsEmployed: 4,
        monthlySalary: 95000
      }
    };

    // Switch Personal -> Home
    const homeApp = applyLoanTypeChange(app, "home");
    expect(homeApp.step1.loanType).toBe("home");
    expect(homeApp.step5.personal).toBeUndefined();
    expect(homeApp.step5.home?.employerOrBusinessName).toBe("Acme Corp");
    expect(homeApp.step2.fullName).toBe("Aarav Mehta");

    // Switch Home -> Business
    const businessApp = applyLoanTypeChange(homeApp, "business");
    expect(businessApp.step1.loanType).toBe("business");
    expect(businessApp.step5.home).toBeUndefined();
    expect(businessApp.step5.business?.businessName).toBe("Acme Corp");
  });

  it("detects cross-step home loan amount exceeding property value minus down payment", () => {
    const app = createEmptyLoanApplication({ userId: "u1", loanType: "home" });
    app.step2 = {
      fullName: "Riya Sharma",
      dateOfBirth: "1990-08-10",
      gender: "female",
      email: "riya@example.com",
      mobileNumber: "9876543210",
      maritalStatus: "married"
    };
    app.step3.panStatus = "verified";
    app.step3.aadhaarStatus = "verified";
    app.step4.currentAddress = {
      addressLine1: "Link Road Andheri West",
      addressLine2: "",
      landmark: "",
      pinCode: "400053",
      city: "Mumbai",
      state: "Maharashtra"
    };
    app.step5.home = {
      employmentType: "salaried",
      employerOrBusinessName: "TechCorp",
      propertyLocation: "Mumbai",
      propertyType: "apartment",
      propertyEstimatedValue: 5000000,
      downPayment: 2000000
    };
    app.step6.loanAmount = 4000000; // exceeds 50L - 20L = 30L

    const issues = validateApplicationCrossStep(app);
    expect(
      issues.some((i) => i.message.includes("exceeds property value minus down payment"))
    ).toBe(true);
  });

  it("enforces document type and size restrictions", () => {
    expect(
      validateDocumentFileMeta({
        name: "script.exe",
        type: "application/x-msdownload",
        size: 1024
      }).valid
    ).toBe(false);

    expect(
      validateDocumentFileMeta({
        name: "huge.pdf",
        type: "application/pdf",
        size: 8 * 1024 * 1024
      }).valid
    ).toBe(false);

    expect(
      validateDocumentFileMeta({
        name: "pan_card.png",
        type: "image/png",
        size: 512 * 1024
      }).valid
    ).toBe(true);
  });
});
