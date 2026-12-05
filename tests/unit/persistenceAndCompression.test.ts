import { describe, expect, it, vi } from "vitest";
import { prepareAndCompressDocument } from "@/lib/storage/compression";
import {
  loadLocalApplications,
  sanitizeApplicationForLocalStorage,
  saveLocalApplications
} from "@/lib/storage/persistence";
import { createEmptyLoanApplication } from "@/store/useLoanStore";

vi.mock("browser-image-compression", () => ({
  default: vi.fn(async (file: File) => {
    const smallerContent = new Uint8Array(Math.max(10, Math.floor(file.size / 2)));
    return new Blob([smallerContent], { type: file.type });
  })
}));

describe("Security Persistence & Browser Image Compression", () => {
  it("strips raw PAN, Aadhaar, signature data URLs, and preview URLs before saving to localStorage", () => {
    const app = createEmptyLoanApplication({ userId: "user-sec-1", loanType: "personal" });
    app.step3.panNumber = "ABCDE1234F";
    app.step3.panMasked = "•••••1234F";
    app.step3.aadhaarNumber = "123456789012";
    app.step3.aadhaarMasked = "XXXX XXXX 9012";
    app.step10.signatureDataUrl = "data:image/png;base64,SECRET_SIG";
    app.documents = [
      {
        id: "doc-1",
        category: "identity_proof",
        fileName: "pan.png",
        mimeType: "image/png",
        originalSizeBytes: 5000,
        compressedSizeBytes: 2500,
        uploadProgress: 100,
        uploadStatus: "uploaded",
        storageBucket: "loan-documents",
        previewUrl: "blob:http://localhost:3000/123",
        uploadedAt: new Date().toISOString()
      }
    ];

    const sanitized = sanitizeApplicationForLocalStorage(app);
    expect(sanitized.step3.panNumber).toBe("");
    expect(sanitized.step3.aadhaarNumber).toBe("");
    expect(sanitized.step3.panMasked).toBe("•••••1234F");
    expect(sanitized.step3.aadhaarMasked).toBe("XXXX XXXX 9012");
    expect(sanitized.step10.signatureDataUrl).toBe("");
    expect(sanitized.documents[0].previewUrl).toBeUndefined();

    saveLocalApplications([app]);
    const rawStored = window.localStorage.getItem("lendora_dev_applications_v1") || "";
    expect(rawStored).not.toContain("ABCDE1234F");
    expect(rawStored).not.toContain("123456789012");
    expect(rawStored).not.toContain("SECRET_SIG");

    const restored = loadLocalApplications("user-sec-1");
    expect(restored.length).toBe(1);
    expect(restored[0].step3.panMasked).toBe("•••••1234F");
  });

  it("compresses JPEG/PNG images and generates preview URLs", async () => {
    const bigBuffer = new Uint8Array(4000);
    const imgFile = new File([bigBuffer], "id-card.jpg", { type: "image/jpeg" });
    const progressCalls: number[] = [];

    const result = await prepareAndCompressDocument(imgFile, (p) => progressCalls.push(p));
    expect(result.originalSizeBytes).toBe(4000);
    expect(result.compressedSizeBytes).toBe(2000);
    expect(result.previewUrl).toBe("blob:mock-preview-url");
    expect(progressCalls[progressCalls.length - 1]).toBe(100);
  });
});
