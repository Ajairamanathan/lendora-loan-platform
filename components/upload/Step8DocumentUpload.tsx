"use client";

import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileImage,
  FileText,
  Lock,
  RefreshCw,
  Trash2,
  UploadCloud,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { prepareAndCompressDocument } from "@/lib/storage/compression";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatBytes, generateId } from "@/lib/utils";
import { getRequiredDocumentCategories } from "@/lib/validation/schemas";
import type {
  ApplicationDocumentItem,
  DocumentCategory,
  LoanType
} from "@/types/loan";

const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  identity_proof: "Identity Proof (PAN / Aadhaar copy)",
  address_proof: "Address Proof (Utility bill / Passport / Rent agreement)",
  income_proof: "Income Proof (Salary slips / ITR / Form 16)",
  bank_statement: "Bank Statement (Optional, last 6 months)",
  property_document: "Property Document (Sale agreement / Allotment letter)",
  business_registration: "Business Registration (GST / Certificate of Incorporation)"
};

interface Step8DocumentUploadProps {
  applicationId: string;
  userId: string;
  loanType: LoanType;
  documents: ApplicationDocumentItem[];
  onUpsertDocument: (doc: ApplicationDocumentItem) => void;
  onRemoveDocument: (docId: string) => void;
  onBack?: () => void;
  onNext?: () => void;
  standalone?: boolean;
}

export function Step8DocumentUpload({
  applicationId,
  userId,
  loanType,
  documents,
  onUpsertDocument,
  onRemoveDocument,
  onBack,
  onNext,
  standalone = false
}: Step8DocumentUploadProps) {
  const requiredCategories = getRequiredDocumentCategories(loanType);
  const availableCategories: DocumentCategory[] = [
    ...requiredCategories,
    "bank_statement"
  ];

  const [selectedCategory, setSelectedCategory] =
    useState<DocumentCategory>(requiredCategories[0]);
  const [replacingDocId, setReplacingDocId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<ApplicationDocumentItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processFiles = async (
    files: FileList | File[],
    categoryOverride?: DocumentCategory,
    replaceId?: string | null
  ) => {
    setUploadError(null);
    const list = Array.from(files);
    if (list.length === 0) return;

    for (const rawFile of list) {
      const targetCategory = categoryOverride || selectedCategory;
      const docId = replaceId || generateId();

      const pendingItem: ApplicationDocumentItem = {
        id: docId,
        category: targetCategory,
        fileName: rawFile.name,
        mimeType: (rawFile.type || "application/pdf") as ApplicationDocumentItem["mimeType"],
        originalSizeBytes: rawFile.size,
        compressedSizeBytes: rawFile.size,
        uploadProgress: 5,
        uploadStatus: "uploading",
        storageBucket: "loan-documents",
        uploadedAt: new Date().toISOString()
      };
      onUpsertDocument(pendingItem);

      try {
        const prepared = await prepareAndCompressDocument(rawFile, (percent) => {
          onUpsertDocument({
            ...pendingItem,
            uploadProgress: Math.min(85, percent)
          });
        });

        // Server-side metadata validation check
        const validateResp = await fetch("/api/documents/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: prepared.file.name,
            mimeType: prepared.mimeType,
            sizeBytes: prepared.compressedSizeBytes,
            category: targetCategory
          })
        });
        if (!validateResp.ok) {
          const errJson = (await validateResp.json()) as { error?: string };
          throw new Error(errJson.error || "Server rejected document");
        }

        const storagePath = `${userId}/${applicationId}/${docId}-${prepared.file.name}`;

        if (isSupabaseConfigured()) {
          const supabase = createSupabaseBrowserClient();
          if (supabase) {
            const { error: uploadErr } = await supabase.storage
              .from("loan-documents")
              .upload(storagePath, prepared.file, { upsert: true });
            if (uploadErr) {
              throw new Error(uploadErr.message);
            }
          }
        }

        onUpsertDocument({
          id: docId,
          category: targetCategory,
          fileName: prepared.file.name,
          mimeType: prepared.mimeType,
          originalSizeBytes: prepared.originalSizeBytes,
          compressedSizeBytes: prepared.compressedSizeBytes,
          uploadProgress: 100,
          uploadStatus: "uploaded",
          storageBucket: "loan-documents",
          storagePath,
          previewUrl: prepared.previewUrl,
          uploadedAt: new Date().toISOString()
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed";
        setUploadError(msg);
        onUpsertDocument({
          ...pendingItem,
          uploadProgress: 0,
          uploadStatus: "error",
          errorMessage: msg
        });
      }
    }
    setReplacingDocId(null);
  };

  const uploadedCategories = new Set(
    documents.filter((d) => d.uploadStatus === "uploaded").map((d) => d.category)
  );
  const missingRequired = requiredCategories.filter((c) => !uploadedCategories.has(c));

  const handleContinue = () => {
    if (missingRequired.length > 0) {
      setUploadError(
        `Please upload all required documents: ${missingRequired
          .map((c) => c.replace(/_/g, " "))
          .join(", ")}.`
      );
      return;
    }
    setUploadError(null);
    onNext?.();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-lendora-bg p-3.5 text-xs text-slate-700 flex items-start gap-2.5">
        <Lock className="h-4 w-4 text-lendora-teal shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-lendora-navy">
            Private Storage &amp; Browser Image Compression
          </p>
          <p className="mt-0.5 text-slate-600">
            Images (JPG/PNG) are compressed directly in your browser before upload. Private files are routed to the authenticated <code>loan-documents</code> bucket when Supabase is configured, and are never persisted to <code>localStorage</code>.
          </p>
        </div>
      </div>

      {/* Required checklist */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {requiredCategories.map((cat) => {
          const isDone = uploadedCategories.has(cat);
          return (
            <div
              key={cat}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                isDone
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              <span className="font-medium">{CATEGORY_LABELS[cat]}</span>
              {isDone ? (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Uploaded
                </Badge>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    fileInputRef.current?.click();
                  }}
                  className="font-semibold text-teal-700 hover:underline"
                >
                  Select &amp; Upload
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Category + Drag & Drop uploader */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="doc-category-select"
            className="text-sm font-medium text-lendora-navy"
          >
            Document Category
          </label>
          <select
            id="doc-category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as DocumentCategory)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-lendora-navy focus:border-lendora-teal focus:outline-none"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              void processFiles(e.dataTransfer.files);
            }
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? "border-lendora-teal bg-lendora-teal-soft/50"
              : "border-slate-300 bg-slate-50/50 hover:border-slate-400"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-card text-lendora-navy">
            <UploadCloud className="h-6 w-6 text-lendora-teal" />
          </div>
          <p className="mt-3 text-sm font-semibold text-lendora-navy">
            Drag &amp; drop PDF, JPG, JPEG, or PNG files here
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Max 10 MB for images (compressed client-side) • Max 5 MB for PDF documents
          </p>
          <input
            ref={fileInputRef}
            type="file"
            data-testid="document-file-input"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            multiple={!replacingDocId}
            onChange={(e) => {
              if (e.target.files?.length) {
                void processFiles(
                  e.target.files,
                  replacingDocId
                    ? documents.find((d) => d.id === replacingDocId)?.category
                    : undefined,
                  replacingDocId
                );
                e.target.value = "";
              }
            }}
            className="sr-only"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setReplacingDocId(null);
              fileInputRef.current?.click();
            }}
          >
            Browse Files
          </Button>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {uploadError}
        </div>
      )}

      {/* Uploaded Document List */}
      {documents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-lendora-navy">
            Uploaded Documents ({documents.length})
          </h3>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {documents.map((doc) => {
              const isPdf = doc.mimeType === "application/pdf";
              const savedPercent =
                doc.originalSizeBytes > doc.compressedSizeBytes
                  ? Math.round(
                      ((doc.originalSizeBytes - doc.compressedSizeBytes) /
                        doc.originalSizeBytes) *
                        100
                    )
                  : 0;

              return (
                <div
                  key={doc.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lendora-bg text-lendora-navy">
                      {isPdf ? (
                        <FileText className="h-5 w-5 text-rose-600" />
                      ) : (
                        <FileImage className="h-5 w-5 text-lendora-teal" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-lendora-navy">
                        {doc.fileName}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{CATEGORY_LABELS[doc.category]}</span>
                        <span>•</span>
                        <span>
                          {formatBytes(doc.compressedSizeBytes)}
                          {savedPercent > 0 &&
                            ` (${savedPercent}% compressed from ${formatBytes(
                              doc.originalSizeBytes
                            )})`}
                        </span>
                      </div>

                      {doc.uploadStatus === "uploading" && (
                        <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-lendora-teal transition-all"
                            style={{ width: `${doc.uploadProgress}%` }}
                          />
                        </div>
                      )}
                      {doc.uploadStatus === "error" && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {doc.errorMessage}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        doc.uploadStatus === "uploaded"
                          ? "success"
                          : doc.uploadStatus === "error"
                          ? "danger"
                          : "teal"
                      }
                    >
                      {doc.uploadStatus}
                    </Badge>
                    {doc.previewUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPreviewDoc(doc)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReplacingDocId(doc.id);
                        fileInputRef.current?.click();
                      }}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Replace
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${doc.fileName}`}
                      onClick={() => onRemoveDocument(doc.id)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && previewDoc.previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-lendora-navy/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Document preview"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h4 className="font-display text-sm font-semibold text-lendora-navy">
                  {previewDoc.fileName}
                </h4>
                <p className="text-xs text-slate-500">
                  {CATEGORY_LABELS[previewDoc.category]} •{" "}
                  {formatBytes(previewDoc.compressedSizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Close preview"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              {previewDoc.mimeType === "application/pdf" ? (
                <iframe
                  src={previewDoc.previewUrl}
                  title={previewDoc.fileName}
                  className="h-[68vh] w-full rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.fileName}
                  className="max-h-[68vh] rounded-lg object-contain shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {!standalone && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-5">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button type="button" size="lg" onClick={handleContinue}>
            Save &amp; Continue
          </Button>
        </div>
      )}
    </div>
  );
}
