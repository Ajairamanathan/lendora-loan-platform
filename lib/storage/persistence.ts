import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { LoanApplicationRecord } from "@/types/loan";

const DEV_APPLICATIONS_KEY = "lendora_dev_applications_v1";

/**
 * Security sanitization:
 * Never store complete PAN/Aadhaar numbers, raw identity documents,
 * or transient blob URLs in localStorage.
 */
export function sanitizeApplicationForLocalStorage(
  app: LoanApplicationRecord
): LoanApplicationRecord {
  return {
    ...app,
    step3: {
      panNumber: "",
      aadhaarNumber: "",
      panMasked: app.step3.panMasked,
      aadhaarMasked: app.step3.aadhaarMasked,
      panStatus: app.step3.panStatus,
      aadhaarStatus: app.step3.aadhaarStatus,
      panVerifiedAt: app.step3.panVerifiedAt,
      aadhaarVerifiedAt: app.step3.aadhaarVerifiedAt,
      panFailureReason: app.step3.panFailureReason,
      aadhaarFailureReason: app.step3.aadhaarFailureReason
    },
    documents: app.documents.map((doc) => ({
      ...doc,
      previewUrl: undefined
    })),
    step10: {
      ...app.step10,
      signatureDataUrl: ""
    }
  };
}

export function loadLocalApplications(userId: string): LoanApplicationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DEV_APPLICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LoanApplicationRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item.userId === userId);
  } catch {
    return [];
  }
}

export function saveLocalApplications(apps: LoanApplicationRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const existingRaw = window.localStorage.getItem(DEV_APPLICATIONS_KEY);
    const existing: LoanApplicationRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
    const byId = new Map<string, LoanApplicationRecord>();
    if (Array.isArray(existing)) {
      for (const item of existing) {
        byId.set(item.id, sanitizeApplicationForLocalStorage(item));
      }
    }
    for (const app of apps) {
      byId.set(app.id, sanitizeApplicationForLocalStorage(app));
    }
    window.localStorage.setItem(
      DEV_APPLICATIONS_KEY,
      JSON.stringify(Array.from(byId.values()))
    );
  } catch {
    // Storage quota or unavailable in restricted context
  }
}

export function deleteLocalApplication(applicationId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEV_APPLICATIONS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as LoanApplicationRecord[];
    if (!Array.isArray(parsed)) return;
    const next = parsed.filter((a) => a.id !== applicationId);
    window.localStorage.setItem(DEV_APPLICATIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export async function syncApplicationToSupabase(
  app: LoanApplicationRecord,
  illustrativeRate: number,
  illustrativeEmi: number
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return false;

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return false;

  const sanitized = sanitizeApplicationForLocalStorage(app);

  const { error } = await supabase.from("loan_applications").upsert({
    id: sanitized.id,
    reference_id: sanitized.referenceId,
    user_id: user.id,
    loan_type: sanitized.step1.loanType,
    status: sanitized.status,
    current_step: sanitized.currentStep,
    last_completed_step: sanitized.lastCompletedStep,
    completion_percentage: sanitized.completionPercentage,
    requested_amount: sanitized.step6.loanAmount,
    requested_tenure_months: sanitized.step6.repaymentTenureMonths,
    illustrative_rate: illustrativeRate,
    illustrative_emi: illustrativeEmi,
    draft_payload: sanitized,
    submitted_at: sanitized.submittedAt ?? null
  });

  return !error;
}
