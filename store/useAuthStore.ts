"use client";

import { create } from "zustand";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AuthUser, LoanType } from "@/types/loan";

const DEV_SESSION_KEY = "lendora_dev_session_v1";

interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  mode: "supabase" | "development";
  error: string | null;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    mobileNumber?: string;
  }) => Promise<{ ok: boolean; error?: string; message?: string }>;
  signInDevDemo: (fullName?: string, email?: string) => void;
  updateProfile: (updates: Partial<Pick<AuthUser, "fullName" | "mobileNumber" | "preferredLoanType">>) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const DEFAULT_DEV_USER: AuthUser = {
  id: "dev-user-001",
  email: "applicant@lendora.dev",
  fullName: "Aarav Mehta",
  mobileNumber: "9876543210",
  preferredLoanType: "personal",
  mode: "development"
};

function readDevSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEV_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.id && parsed.email) {
      return { ...parsed, mode: "development" };
    }
    return null;
  } catch {
    return null;
  }
}

function writeDevSession(user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!user) {
      window.localStorage.removeItem(DEV_SESSION_KEY);
    } else {
      // Never store passwords or sensitive credentials in localStorage
      window.localStorage.setItem(DEV_SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage issues
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,
  isLoading: false,
  mode: isSupabaseConfigured() ? "supabase" : "development",
  error: null,

  initialize: async () => {
    if (get().isInitialized) return;
    set({ isLoading: true });

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        const {
          data: { user }
        } = await supabase.auth.getUser();
        if (user) {
          set({
            user: {
              id: user.id,
              email: user.email || "",
              fullName:
                (user.user_metadata?.full_name as string | undefined) ||
                user.email?.split("@")[0] ||
                "Applicant",
              mobileNumber: user.user_metadata?.mobile_number as string | undefined,
              mode: "supabase"
            },
            mode: "supabase",
            isInitialized: true,
            isLoading: false
          });
          return;
        }
        set({ user: null, mode: "supabase", isInitialized: true, isLoading: false });
        return;
      }
    }

    const devUser = readDevSession();
    set({
      user: devUser,
      mode: "development",
      isInitialized: true,
      isLoading: false
    });
  },

  signIn: async (email, password) => {
    set({ isLoading: true, error: null });

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        set({ isLoading: false, error: "Supabase client unavailable" });
        return { ok: false, error: "Supabase client unavailable" };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error || !data.user) {
        const msg = error?.message || "Invalid login credentials";
        set({ isLoading: false, error: msg });
        return { ok: false, error: msg };
      }

      set({
        user: {
          id: data.user.id,
          email: data.user.email || email,
          fullName:
            (data.user.user_metadata?.full_name as string | undefined) ||
            email.split("@")[0],
          mobileNumber: data.user.user_metadata?.mobile_number as string | undefined,
          mode: "supabase"
        },
        isLoading: false,
        error: null
      });
      return { ok: true };
    }

    // Clearly labeled Development Mode sign-in (does not claim production auth or store passwords)
    if (!email.includes("@") || password.length < 6) {
      const msg = "Enter a valid email and a password of at least 6 characters";
      set({ isLoading: false, error: msg });
      return { ok: false, error: msg };
    }

    const devUser: AuthUser = {
      id: `dev-${email.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      email: email.trim().toLowerCase(),
      fullName: email.split("@")[0].replace(/[._-]/g, " "),
      mode: "development"
    };
    writeDevSession(devUser);
    set({ user: devUser, isLoading: false, error: null });
    return { ok: true };
  },

  signUp: async ({ email, password, fullName, mobileNumber }) => {
    set({ isLoading: true, error: null });

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        set({ isLoading: false, error: "Supabase client unavailable" });
        return { ok: false, error: "Supabase client unavailable" };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            mobile_number: mobileNumber
          }
        }
      });

      if (error) {
        set({ isLoading: false, error: error.message });
        return { ok: false, error: error.message };
      }

      if (data.user && data.session) {
        set({
          user: {
            id: data.user.id,
            email: data.user.email || email,
            fullName,
            mobileNumber,
            mode: "supabase"
          },
          isLoading: false
        });
        return { ok: true };
      }

      set({ isLoading: false });
      return {
        ok: true,
        message: "Account created. Please check your email to verify your address before signing in."
      };
    }

    if (!email.includes("@") || password.length < 6 || fullName.trim().length < 2) {
      const msg = "Provide your full name, valid email, and password (6+ characters).";
      set({ isLoading: false, error: msg });
      return { ok: false, error: msg };
    }

    const devUser: AuthUser = {
      id: `dev-${email.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      email: email.trim().toLowerCase(),
      fullName: fullName.trim(),
      mobileNumber: mobileNumber?.trim(),
      mode: "development"
    };
    writeDevSession(devUser);
    set({ user: devUser, isLoading: false, error: null });
    return { ok: true };
  },

  signInDevDemo: (fullName, email) => {
    if (isSupabaseConfigured()) return;
    const devUser: AuthUser = {
      ...DEFAULT_DEV_USER,
      fullName: fullName?.trim() || DEFAULT_DEV_USER.fullName,
      email: email?.trim() || DEFAULT_DEV_USER.email
    };
    writeDevSession(devUser);
    set({ user: devUser, mode: "development", isInitialized: true, error: null });
  },

  updateProfile: async (updates) => {
    const current = get().user;
    if (!current) return;
    const next: AuthUser = { ...current, ...updates };
    if (current.mode === "supabase") {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.from("profiles").upsert({
          id: current.id,
          email: current.email,
          full_name: next.fullName,
          mobile_number: next.mobileNumber || null,
          preferred_loan_type: next.preferredLoanType || null
        });
      }
    } else {
      writeDevSession(next);
    }
    set({ user: next });
  },

  signOut: async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    }
    writeDevSession(null);
    set({ user: null, error: null });
  },

  clearError: () => set({ error: null })
}));
