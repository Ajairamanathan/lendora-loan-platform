"use client";

import React, { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";
import { CheckCircle2, Eraser, Info, PenTool, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormField, inputBaseClass } from "@/components/ui/FormField";
import { sha256Hex } from "@/lib/utils";
import { step10Schema } from "@/lib/validation/schemas";
import type { Step10SignatureData } from "@/types/loan";

interface Step10ESignatureProps {
  initialData: Step10SignatureData;
  onUpdate: (data: Partial<Step10SignatureData>) => void;
  onSubmitApplication: () => Promise<void>;
  onBack?: () => void;
  canSubmit: boolean;
}

export function Step10ESignature({
  initialData,
  onUpdate,
  onSubmitApplication,
  onBack,
  canSubmit
}: Step10ESignatureProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);

  const [signerName, setSignerName] = useState(initialData.signerName || "");
  const [consentAccepted, setConsentAccepted] = useState(initialData.consentAccepted);
  const [previewDataUrl, setPreviewDataUrl] = useState(initialData.signatureDataUrl || "");
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const width = canvas.offsetWidth || 560;
      const height = 180;
      if (canvas.width === width * ratio && canvas.height === height * ratio) {
        return;
      }
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.scale(ratio, ratio);
      }
      padRef.current?.clear();
    };

    resizeCanvas();
    const pad = new SignaturePad(canvas, {
      penColor: "#101D35",
      backgroundColor: "#FFFFFF"
    });
    padRef.current = pad;

    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      pad.off();
    };
  }, []);

  const handleCapturePreview = async () => {
    setError(null);
    const pad = padRef.current;
    if (!pad || pad.isEmpty()) {
      setError("Please draw your signature on the canvas first.");
      return;
    }
    const dataUrl = pad.toDataURL("image/png");
    const hash = await sha256Hex(`${signerName}:${dataUrl.slice(0, 128)}`);
    setPreviewDataUrl(dataUrl);
    onUpdate({
      signatureDataUrl: dataUrl,
      signatureCaptured: true,
      signerName,
      consentAccepted,
      signedAt: new Date().toISOString(),
      signatureHash: hash
    });
  };

  const handleClear = () => {
    padRef.current?.clear();
    setPreviewDataUrl("");
    setError(null);
    onUpdate({
      signatureDataUrl: "",
      signatureCaptured: false,
      signedAt: undefined,
      signatureHash: undefined
    });
  };

  const handleValidateAndOpenConfirm = async () => {
    setError(null);
    let dataUrl = previewDataUrl;
    if (!dataUrl && padRef.current && !padRef.current.isEmpty()) {
      dataUrl = padRef.current.toDataURL("image/png");
      const hash = await sha256Hex(`${signerName}:${dataUrl.slice(0, 128)}`);
      setPreviewDataUrl(dataUrl);
      onUpdate({
        signatureDataUrl: dataUrl,
        signatureCaptured: true,
        signerName,
        consentAccepted,
        signedAt: new Date().toISOString(),
        signatureHash: hash
      });
    }

    const parsed = step10Schema.safeParse({
      signatureCaptured: Boolean(dataUrl),
      signatureDataUrl: dataUrl,
      signerName,
      consentAccepted
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Complete your signature and consent");
      return;
    }
    if (!canSubmit) {
      setError("Please resolve any incomplete sections in Step 9 Review before submitting.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmedSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmitApplication();
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-lendora-bg p-4 text-xs text-slate-700 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-lendora-teal shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-lendora-navy">
            E-Signature Intent Notice
          </p>
          <p>
            Drawing a signature here records applicant acknowledgement within this application workflow. It does not by itself constitute a legally binding statutory electronic signature — production legal signing requires a certified e-signature provider (e.g., Aadhaar eSign / DocuSign) and statutory consent audit workflow.
          </p>
        </div>
      </div>

      <FormField id="signer-name" label="Signer Full Legal Name" required>
        <input
          id="signer-name"
          type="text"
          value={signerName}
          onChange={(e) => {
            setSignerName(e.target.value);
            onUpdate({ signerName: e.target.value });
          }}
          placeholder="Enter full legal name"
          className={inputBaseClass}
        />
      </FormField>

      {/* Canvas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-medium text-lendora-navy">
            <PenTool className="h-4 w-4 text-lendora-teal" />
            Draw Signature (Mouse or Touch)
          </span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleClear}>
              <Eraser className="h-3.5 w-3.5" />
              Clear / Redraw
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={handleCapturePreview}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Save Signature Preview
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-white">
          <canvas
            ref={canvasRef}
            data-testid="signature-canvas"
            className="h-[180px] w-full touch-none cursor-crosshair"
          />
        </div>
      </div>

      {previewDataUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900">
              Captured Signature Preview
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-lendora-navy"
            >
              <RotateCcw className="h-3 w-3" />
              Redraw
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewDataUrl}
              alt="Captured applicant signature preview"
              className="h-20 w-auto object-contain"
            />
          </div>
        </div>
      )}

      <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => {
            setConsentAccepted(e.target.checked);
            onUpdate({ consentAccepted: e.target.checked });
          }}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-lendora-teal focus:ring-lendora-teal"
        />
        <span>
          I confirm that the information submitted in this loan application is accurate to the best of my knowledge. I understand that identity checks and EMI / pre-approval summaries in this platform are illustrative simulations and do not guarantee loan approval.
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
        {onBack ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Back to Review
          </Button>
        ) : (
          <div />
        )}
        <Button type="button" variant="secondary" size="lg" onClick={handleValidateAndOpenConfirm}>
          Confirm &amp; Submit Application
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Submit Loan Application?"
        description="Once submitted, your application moves to the Pre-Approval Summary stage with Submitted status. You can review your reference ID and download or print the illustrative summary."
        confirmLabel="Submit Application"
        cancelLabel="Review Again"
        loading={submitting}
        onConfirm={handleConfirmedSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
