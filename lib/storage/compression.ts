import imageCompression from "browser-image-compression";
import { validateDocumentFileMeta } from "@/lib/validation/schemas";

export interface PreparedDocumentResult {
  file: File;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  mimeType: "application/pdf" | "image/jpeg" | "image/png";
  previewUrl?: string;
}

export async function prepareAndCompressDocument(
  rawFile: File,
  onProgress?: (percent: number) => void
): Promise<PreparedDocumentResult> {
  const validation = validateDocumentFileMeta({
    name: rawFile.name,
    type: rawFile.type,
    size: rawFile.size
  });

  if (!validation.valid) {
    throw new Error(validation.error || "Invalid document file");
  }

  const originalSizeBytes = rawFile.size;
  let processedFile: File = rawFile;

  if (rawFile.type === "image/jpeg" || rawFile.type === "image/png") {
    onProgress?.(20);
    const compressedBlob = await imageCompression(rawFile, {
      maxSizeMB: 1.2,
      maxWidthOrHeight: 1920,
      useWebWorker: typeof Worker !== "undefined",
      onProgress: (p) => {
        onProgress?.(Math.min(85, 20 + Math.round(p * 0.65)));
      }
    });
    processedFile = new File([compressedBlob], rawFile.name, {
      type: compressedBlob.type || rawFile.type,
      lastModified: Date.now()
    });
  } else {
    onProgress?.(60);
  }

  onProgress?.(100);

  const previewUrl =
    typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(processedFile)
      : undefined;

  return {
    file: processedFile,
    originalSizeBytes,
    compressedSizeBytes: processedFile.size,
    mimeType: rawFile.type as "application/pdf" | "image/jpeg" | "image/png",
    previewUrl
  };
}
