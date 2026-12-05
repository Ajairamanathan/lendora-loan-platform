import { NextResponse } from "next/server";
import { validateDocumentFileMeta } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fileName?: string;
      mimeType?: string;
      sizeBytes?: number;
      category?: string;
    };

    const result = validateDocumentFileMeta({
      name: body.fileName || "",
      type: body.mimeType || "",
      size: Number(body.sizeBytes || 0)
    });

    if (!result.valid) {
      return NextResponse.json(
        { valid: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      storagePolicy: "private-bucket",
      message: "Document metadata validated"
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
