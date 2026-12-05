"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import {
  AADHAAR_REGEX,
  PAN_REGEX,
  formatAadhaarGrouped,
  maskAadhaar,
  maskPan,
  normalizeAadhaar,
  normalizePan
} from "@/lib/validation/schemas";
import type { Step3IdentityVerificationData, VerificationStatus } from "@/types/loan";

interface Step3IdentityVerificationFormProps {
  initialData: Step3IdentityVerificationData;
  onUpdate: (data: Partial<Step3IdentityVerificationData>) => void;
  onBack: () => void;
  onNext: () => void;
}

function StatusBadge({ status }: { status: VerificationStatus }) {
  if (status === "verified") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Simulated Verified
      </Badge>
    );
  }
  if (status === "verifying") {
    return (
      <Badge variant="teal">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Simulating Check...
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="danger">
        <XCircle className="h-3.5 w-3.5" />
        Simulation Failed
      </Badge>
    );
  }
  return <Badge variant="default">Unverified</Badge>;
}

export function Step3IdentityVerificationForm({
  initialData,
  onUpdate,
  onBack,
  onNext
}: Step3IdentityVerificationFormProps) {
  const [panInput, setPanInput] = useState(initialData.panNumber || "");
  const [aadhaarInput, setAadhaarInput] = useState(initialData.aadhaarNumber || "");
  const [showPan, setShowPan] = useState(false);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [panError, setPanError] = useState<string | undefined>();
  const [aadhaarError, setAadhaarError] = useState<string | undefined>();
  const [stepError, setStepError] = useState<string | undefined>();

  const runPanSimulation = async (simulateFailure = false) => {
    const clean = normalizePan(panInput);
    if (!PAN_REGEX.test(clean)) {
      setPanError("Enter a valid 10-character PAN (e.g., ABCDE1234F)");
      return;
    }
    setPanError(undefined);
    onUpdate({
      panNumber: clean,
      panMasked: maskPan(clean),
      panStatus: "verifying",
      panFailureReason: undefined
    });

    try {
      const resp = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "pan", value: clean, simulateFailure })
      });
      const json = (await resp.json()) as {
        verified: boolean;
        masked?: string;
        verifiedAt?: string;
        reason?: string;
      };
      if (json.verified) {
        onUpdate({
          panNumber: clean,
          panMasked: json.masked || maskPan(clean),
          panStatus: "verified",
          panVerifiedAt: json.verifiedAt,
          panFailureReason: undefined
        });
      } else {
        onUpdate({
          panNumber: clean,
          panMasked: json.masked || maskPan(clean),
          panStatus: "failed",
          panFailureReason: json.reason || "Simulated PAN check failed"
        });
      }
    } catch {
      onUpdate({
        panStatus: "failed",
        panFailureReason: "Unable to reach simulation endpoint"
      });
    }
  };

  const runAadhaarSimulation = async (simulateFailure = false) => {
    const clean = normalizeAadhaar(aadhaarInput);
    if (!AADHAAR_REGEX.test(clean)) {
      setAadhaarError("Enter a valid 12-digit Aadhaar number");
      return;
    }
    setAadhaarError(undefined);
    onUpdate({
      aadhaarNumber: clean,
      aadhaarMasked: maskAadhaar(clean),
      aadhaarStatus: "verifying",
      aadhaarFailureReason: undefined
    });

    try {
      const resp = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "aadhaar", value: clean, simulateFailure })
      });
      const json = (await resp.json()) as {
        verified: boolean;
        masked?: string;
        verifiedAt?: string;
        reason?: string;
      };
      if (json.verified) {
        onUpdate({
          aadhaarNumber: clean,
          aadhaarMasked: json.masked || maskAadhaar(clean),
          aadhaarStatus: "verified",
          aadhaarVerifiedAt: json.verifiedAt,
          aadhaarFailureReason: undefined
        });
      } else {
        onUpdate({
          aadhaarNumber: clean,
          aadhaarMasked: json.masked || maskAadhaar(clean),
          aadhaarStatus: "failed",
          aadhaarFailureReason: json.reason || "Simulated Aadhaar check failed"
        });
      }
    } catch {
      onUpdate({
        aadhaarStatus: "failed",
        aadhaarFailureReason: "Unable to reach simulation endpoint"
      });
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      initialData.panStatus !== "verified" ||
      initialData.aadhaarStatus !== "verified"
    ) {
      setStepError(
        "Complete both simulated PAN and Aadhaar verifications before proceeding."
      );
      return;
    }
    setStepError(undefined);
    onNext();
  };

  return (
    <form onSubmit={handleContinue} className="space-y-6" noValidate>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              Simulation Only — Not Connected to Government Databases
            </p>
            <p>
              LENDORA validates PAN &amp; Aadhaar format and runs a local verification simulation.
              No NSDL or UIDAI database query is performed, no Aadhaar OTP is requested or stored,
              and complete identity numbers are never saved to browser localStorage or logs.
            </p>
          </div>
        </div>
      </div>

      {/* PAN Card Verification */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-lendora-teal" />
            <h3 className="font-display text-base font-semibold text-lendora-navy">
              PAN Format &amp; Simulated Verification
            </h3>
          </div>
          <StatusBadge status={initialData.panStatus} />
        </div>

        <FormField
          id="panNumber"
          label="Permanent Account Number (PAN)"
          required
          hint={
            initialData.panMasked
              ? `Masked record stored: ${initialData.panMasked}`
              : "Format: 5 uppercase letters, 4 digits, 1 uppercase letter (e.g., ABCDE1234F)"
          }
          error={panError || initialData.panFailureReason}
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <input
                id="panNumber"
                type={showPan ? "text" : "password"}
                value={panInput}
                maxLength={10}
                autoComplete="off"
                onChange={(e) => {
                  const next = normalizePan(e.target.value);
                  setPanInput(next);
                  setPanError(undefined);
                  if (initialData.panStatus !== "unverified") {
                    onUpdate({
                      panNumber: next,
                      panMasked: maskPan(next),
                      panStatus: "unverified",
                      panFailureReason: undefined
                    });
                  }
                }}
                placeholder="ABCDE1234F"
                className={`${inputBaseClass} pr-10 font-mono tracking-wider uppercase`}
              />
              <button
                type="button"
                onClick={() => setShowPan((v) => !v)}
                aria-label={showPan ? "Hide PAN" : "Show PAN"}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-lendora-navy"
              >
                {showPan ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button
              type="button"
              variant={initialData.panStatus === "verified" ? "outline" : "secondary"}
              onClick={() => runPanSimulation(false)}
              loading={initialData.panStatus === "verifying"}
            >
              {initialData.panStatus === "failed" ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Retry Check
                </>
              ) : initialData.panStatus === "verified" ? (
                "Re-verify PAN"
              ) : (
                "Simulate PAN Verify"
              )}
            </Button>
          </div>
        </FormField>

        {initialData.panStatus !== "unverified" && (
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Masked reference: <strong className="font-mono text-lendora-navy">{initialData.panMasked}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setPanInput("");
                onUpdate({
                  panNumber: "",
                  panMasked: "",
                  panStatus: "unverified",
                  panFailureReason: undefined
                });
              }}
              className="text-teal-700 hover:underline font-medium"
            >
              Correct / Clear PAN
            </button>
          </div>
        )}
      </div>

      {/* Aadhaar Verification */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-lendora-teal" />
            <h3 className="font-display text-base font-semibold text-lendora-navy">
              Aadhaar Format &amp; Simulated Verification
            </h3>
          </div>
          <StatusBadge status={initialData.aadhaarStatus} />
        </div>

        <FormField
          id="aadhaarNumber"
          label="12-Digit Aadhaar Number"
          required
          hint={
            initialData.aadhaarMasked
              ? `Masked display: ${initialData.aadhaarMasked}`
              : "12 digits only. Displayed masked after entry (XXXX XXXX 1234)."
          }
          error={aadhaarError || initialData.aadhaarFailureReason}
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <input
                id="aadhaarNumber"
                type={showAadhaar ? "text" : "password"}
                inputMode="numeric"
                autoComplete="off"
                value={showAadhaar ? formatAadhaarGrouped(aadhaarInput) : aadhaarInput}
                onChange={(e) => {
                  const clean = normalizeAadhaar(e.target.value);
                  setAadhaarInput(clean);
                  setAadhaarError(undefined);
                  if (initialData.aadhaarStatus !== "unverified") {
                    onUpdate({
                      aadhaarNumber: clean,
                      aadhaarMasked: maskAadhaar(clean),
                      aadhaarStatus: "unverified",
                      aadhaarFailureReason: undefined
                    });
                  }
                }}
                placeholder="1234 5678 9012"
                className={`${inputBaseClass} pr-10 font-mono tracking-wider`}
              />
              <button
                type="button"
                onClick={() => setShowAadhaar((v) => !v)}
                aria-label={showAadhaar ? "Mask Aadhaar" : "Show Aadhaar"}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-lendora-navy"
              >
                {showAadhaar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button
              type="button"
              variant={initialData.aadhaarStatus === "verified" ? "outline" : "secondary"}
              onClick={() => runAadhaarSimulation(false)}
              loading={initialData.aadhaarStatus === "verifying"}
            >
              {initialData.aadhaarStatus === "failed" ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Retry Check
                </>
              ) : initialData.aadhaarStatus === "verified" ? (
                "Re-verify Aadhaar"
              ) : (
                "Simulate Aadhaar Verify"
              )}
            </Button>
          </div>
        </FormField>

        {initialData.aadhaarStatus !== "unverified" && (
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Masked Aadhaar:{" "}
              <strong className="font-mono text-lendora-navy">
                {initialData.aadhaarMasked}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setAadhaarInput("");
                onUpdate({
                  aadhaarNumber: "",
                  aadhaarMasked: "",
                  aadhaarStatus: "unverified",
                  aadhaarFailureReason: undefined
                });
              }}
              className="text-teal-700 hover:underline font-medium"
            >
              Correct / Clear Aadhaar
            </button>
          </div>
        )}
      </div>

      {stepError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {stepError}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" size="lg">
          Save &amp; Continue
        </Button>
      </div>
    </form>
  );
}
