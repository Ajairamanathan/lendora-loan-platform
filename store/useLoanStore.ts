"use client";

import { create } from "zustand";
import {
  calculateReducingBalanceEmi,
  ILLUSTRATIVE_DEFAULT_RATES
} from "@/lib/calculations/emi";
import {
  applyLoanTypeChange,
  createDefaultStep5ForLoanType,
  LOAN_TYPE_DEFAULTS,
  recalculateApplicationCompletion
} from "@/lib/loan/conditionalEngine";
import {
  deleteLocalApplication,
  loadLocalApplications,
  saveLocalApplications,
  syncApplicationToSupabase
} from "@/lib/storage/persistence";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { generateId, generateReferenceId } from "@/lib/utils";
import type {
  ApplicationDocumentItem,
  ApplicationStatus,
  LoanApplicationRecord,
  LoanType,
  Step10SignatureData,
  Step1LoanTypeData,
  Step2PersonalDetailsData,
  Step3IdentityVerificationData,
  Step4AddressDetailsData,
  Step5ConditionalData,
  Step6LoanRequirementsData,
  Step7FinancialDetailsData
} from "@/types/loan";

export type SaveIndicatorState = "idle" | "saving" | "saved" | "error";

export function createEmptyLoanApplication(params: {
  userId: string;
  loanType?: LoanType;
  fullName?: string;
  email?: string;
  mobileNumber?: string;
}): LoanApplicationRecord {
  const loanType = params.loanType || "personal";
  const defaults = LOAN_TYPE_DEFAULTS[loanType];
  const now = new Date().toISOString();
  const initialEmi = calculateReducingBalanceEmi({
    principal: defaults.amount,
    annualInterestRatePercent: defaults.rate,
    tenureMonths: defaults.tenureMonths
  }).monthlyEmi;

  const base: LoanApplicationRecord = {
    id: generateId(),
    referenceId: generateReferenceId(),
    userId: params.userId,
    status: "draft",
    currentStep: 1,
    lastCompletedStep: 0,
    completedSteps: [],
    completionPercentage: 0,
    createdAt: now,
    updatedAt: now,
    lastSavedAt: now,
    step1: {
      loanType,
      loanPurpose: defaults.purpose,
      requestedAmount: defaults.amount,
      loanTenureMonths: defaults.tenureMonths
    },
    step2: {
      fullName: params.fullName || "",
      dateOfBirth: "",
      gender: "prefer_not_to_say",
      email: params.email || "",
      mobileNumber: params.mobileNumber || "",
      maritalStatus: "single"
    },
    step3: {
      panNumber: "",
      aadhaarNumber: "",
      panMasked: "",
      aadhaarMasked: "",
      panStatus: "unverified",
      aadhaarStatus: "unverified"
    },
    step4: {
      currentAddress: {
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        pinCode: "",
        city: "",
        state: ""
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
    },
    step5: createDefaultStep5ForLoanType(loanType),
    step6: {
      loanAmount: defaults.amount,
      loanPurpose: defaults.purpose,
      repaymentTenureMonths: defaults.tenureMonths,
      preferredMonthlyEmi: initialEmi,
      illustrativeInterestRate: ILLUSTRATIVE_DEFAULT_RATES[loanType]
    },
    step7: {
      monthlyIncome: 65000,
      monthlyExpenses: 22000,
      hasExistingLoans: false,
      existingEmi: 0,
      otherIncome: 0,
      savings: 150000
    },
    documents: [],
    step10: {
      signatureDataUrl: "",
      signatureCaptured: false,
      signerName: params.fullName || "",
      consentAccepted: false
    }
  };

  return recalculateApplicationCompletion(base);
}

interface LoanStoreState {
  applications: LoanApplicationRecord[];
  activeApplicationId: string | null;
  saveStatus: SaveIndicatorState;
  lastSavedAt: string | null;
  loadedForUserId: string | null;
  loadApplications: (userId: string) => Promise<void>;
  createApplication: (params: {
    userId: string;
    loanType?: LoanType;
    fullName?: string;
    email?: string;
    mobileNumber?: string;
  }) => LoanApplicationRecord;
  setActiveApplication: (id: string) => void;
  getApplicationById: (id: string) => LoanApplicationRecord | undefined;
  setCurrentStep: (id: string, step: number) => void;
  changeLoanType: (id: string, loanType: LoanType) => void;
  updateStep1: (id: string, data: Step1LoanTypeData) => void;
  updateStep2: (id: string, data: Step2PersonalDetailsData) => void;
  updateStep3: (id: string, data: Partial<Step3IdentityVerificationData>) => void;
  updateStep4: (id: string, data: Step4AddressDetailsData) => void;
  updateStep5: (id: string, data: Step5ConditionalData) => void;
  updateStep6: (id: string, data: Step6LoanRequirementsData) => void;
  updateStep7: (id: string, data: Step7FinancialDetailsData) => void;
  upsertDocument: (id: string, doc: ApplicationDocumentItem) => void;
  removeDocument: (id: string, docId: string) => void;
  updateStep10: (id: string, data: Partial<Step10SignatureData>) => void;
  submitApplication: (id: string) => Promise<LoanApplicationRecord | null>;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;
  deleteDraft: (id: string) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleDebouncedPersist(
  app: LoanApplicationRecord,
  setSaveStatus: (status: SaveIndicatorState, savedAt?: string) => void
) {
  setSaveStatus("saving");
  if (saveTimer) {
    clearTimeout(saveTimer);
  }
  saveTimer = setTimeout(async () => {
    try {
      const now = new Date().toISOString();
      const timestamped: LoanApplicationRecord = {
        ...app,
        lastSavedAt: now,
        updatedAt: now
      };
      saveLocalApplications([timestamped]);
      if (isSupabaseConfigured()) {
        const emi = calculateReducingBalanceEmi({
          principal: timestamped.step6.loanAmount,
          annualInterestRatePercent: timestamped.step6.illustrativeInterestRate,
          tenureMonths: timestamped.step6.repaymentTenureMonths
        }).monthlyEmi;
        await syncApplicationToSupabase(
          timestamped,
          timestamped.step6.illustrativeInterestRate,
          emi
        );
      }
      setSaveStatus("saved", now);
    } catch {
      setSaveStatus("error");
    }
  }, 450);
}

export const useLoanStore = create<LoanStoreState>((set, get) => {
  const mutateApp = (
    id: string,
    updater: (app: LoanApplicationRecord) => LoanApplicationRecord
  ) => {
    let updatedApp: LoanApplicationRecord | null = null;
    set((state) => {
      const nextApps = state.applications.map((item) => {
        if (item.id !== id) return item;
        const transformed = recalculateApplicationCompletion({
          ...updater(item),
          updatedAt: new Date().toISOString()
        });
        updatedApp = transformed;
        return transformed;
      });
      return { applications: nextApps };
    });

    if (updatedApp) {
      scheduleDebouncedPersist(updatedApp, (saveStatus, savedAt) =>
        set((s) => ({
          saveStatus,
          lastSavedAt: savedAt ?? s.lastSavedAt
        }))
      );
    }
  };

  return {
    applications: [],
    activeApplicationId: null,
    saveStatus: "idle",
    lastSavedAt: null,
    loadedForUserId: null,

    loadApplications: async (userId) => {
      if (!userId) return;
      const localApps = loadLocalApplications(userId);
      set({
        applications: localApps.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        ),
        activeApplicationId: localApps[0]?.id ?? null,
        loadedForUserId: userId
      });
    },

    createApplication: (params) => {
      const created = createEmptyLoanApplication(params);
      set((state) => ({
        applications: [created, ...state.applications],
        activeApplicationId: created.id,
        saveStatus: "saved",
        lastSavedAt: created.lastSavedAt
      }));
      saveLocalApplications([created]);
      return created;
    },

    setActiveApplication: (id) => set({ activeApplicationId: id }),

    getApplicationById: (id) => get().applications.find((a) => a.id === id),

    setCurrentStep: (id, step) => {
      const bounded = Math.max(1, Math.min(11, step));
      mutateApp(id, (app) => ({ ...app, currentStep: bounded }));
    },

    changeLoanType: (id, loanType) => {
      mutateApp(id, (app) => applyLoanTypeChange(app, loanType));
    },

    updateStep1: (id, data) => {
      mutateApp(id, (app) => {
        let next = app;
        if (data.loanType !== app.step1.loanType) {
          next = applyLoanTypeChange(app, data.loanType);
        }
        return {
          ...next,
          step1: data,
          step6: {
            ...next.step6,
            loanAmount: data.requestedAmount,
            loanPurpose: data.loanPurpose,
            repaymentTenureMonths: data.loanTenureMonths
          }
        };
      });
    },

    updateStep2: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step2: data,
        step10: {
          ...app.step10,
          signerName: app.step10.signerName || data.fullName
        }
      }));
    },

    updateStep3: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step3: { ...app.step3, ...data }
      }));
    },

    updateStep4: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step4: data
      }));
    },

    updateStep5: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step5: { ...app.step5, ...data }
      }));
    },

    updateStep6: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step6: data,
        step1: {
          ...app.step1,
          requestedAmount: data.loanAmount,
          loanPurpose: data.loanPurpose,
          loanTenureMonths: data.repaymentTenureMonths
        }
      }));
    },

    updateStep7: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step7: data
      }));
    },

    upsertDocument: (id, doc) => {
      mutateApp(id, (app) => {
        const exists = app.documents.some((d) => d.id === doc.id);
        const nextDocs = exists
          ? app.documents.map((d) => (d.id === doc.id ? doc : d))
          : [...app.documents, doc];
        return { ...app, documents: nextDocs };
      });
    },

    removeDocument: (id, docId) => {
      mutateApp(id, (app) => ({
        ...app,
        documents: app.documents.filter((d) => d.id !== docId)
      }));
    },

    updateStep10: (id, data) => {
      mutateApp(id, (app) => ({
        ...app,
        step10: { ...app.step10, ...data }
      }));
    },

    submitApplication: async (id) => {
      const target = get().applications.find((a) => a.id === id);
      if (!target) return null;

      const now = new Date().toISOString();
      const submitted: LoanApplicationRecord = recalculateApplicationCompletion({
        ...target,
        status: "submitted",
        currentStep: 11,
        submittedAt: now,
        updatedAt: now,
        lastSavedAt: now
      });

      set((state) => ({
        applications: state.applications.map((a) => (a.id === id ? submitted : a)),
        saveStatus: "saved",
        lastSavedAt: now
      }));
      saveLocalApplications([submitted]);

      if (isSupabaseConfigured()) {
        const emi = calculateReducingBalanceEmi({
          principal: submitted.step6.loanAmount,
          annualInterestRatePercent: submitted.step6.illustrativeInterestRate,
          tenureMonths: submitted.step6.repaymentTenureMonths
        }).monthlyEmi;
        await syncApplicationToSupabase(
          submitted,
          submitted.step6.illustrativeInterestRate,
          emi
        );
      }

      return submitted;
    },

    updateApplicationStatus: (id, status) => {
      mutateApp(id, (app) => ({ ...app, status }));
    },

    deleteDraft: (id) => {
      deleteLocalApplication(id);
      set((state) => ({
        applications: state.applications.filter((a) => a.id !== id),
        activeApplicationId:
          state.activeApplicationId === id
            ? state.applications.find((a) => a.id !== id)?.id ?? null
            : state.activeApplicationId
      }));
    }
  };
});
