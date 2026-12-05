import { NextResponse } from "next/server";
import {
  AADHAAR_REGEX,
  PAN_REGEX,
  maskAadhaar,
  maskPan,
  normalizeAadhaar,
  normalizePan
} from "@/lib/validation/schemas";

/**
 * Simulated identity format and verification check.
 * IMPORTANT:
 * - Does NOT connect to NSDL, UIDAI, or any government database.
 * - Never requests or stores Aadhaar OTPs.
 * - Never logs raw PAN or Aadhaar values.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: "pan" | "aadhaar";
      value?: string;
      simulateFailure?: boolean;
    };

    if (body.type === "pan") {
      const normalized = normalizePan(body.value || "");
      if (!PAN_REGEX.test(normalized)) {
        return NextResponse.json(
          {
            verified: false,
            isSimulation: true,
            masked: maskPan(normalized),
            reason: "PAN format must match 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)"
          },
          { status: 400 }
        );
      }

      // Deterministic demo failure rule if user tests "FAILP0000F" or clicks simulate failure
      if (body.simulateFailure || normalized === "FAILP0000F") {
        return NextResponse.json({
          verified: false,
          isSimulation: true,
          masked: maskPan(normalized),
          reason: "Simulated verification mismatch. Please review your PAN or retry."
        });
      }

      return NextResponse.json({
        verified: true,
        isSimulation: true,
        masked: maskPan(normalized),
        verifiedAt: new Date().toISOString(),
        notice: "Simulated format & demo check only (not connected to government records)."
      });
    }

    if (body.type === "aadhaar") {
      const normalized = normalizeAadhaar(body.value || "");
      if (!AADHAAR_REGEX.test(normalized)) {
        return NextResponse.json(
          {
            verified: false,
            isSimulation: true,
            masked: maskAadhaar(normalized),
            reason: "Aadhaar must be exactly 12 digits"
          },
          { status: 400 }
        );
      }

      if (body.simulateFailure || normalized === "000000000000") {
        return NextResponse.json({
          verified: false,
          isSimulation: true,
          masked: maskAadhaar(normalized),
          reason: "Simulated Aadhaar check declined (test sequence). Correct and retry."
        });
      }

      return NextResponse.json({
        verified: true,
        isSimulation: true,
        masked: maskAadhaar(normalized),
        verifiedAt: new Date().toISOString(),
        notice: "Simulated format & demo check only (no UIDAI/OTP check performed)."
      });
    }

    return NextResponse.json(
      { verified: false, reason: "Unsupported verification type" },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { verified: false, reason: "Malformed verification request" },
      { status: 400 }
    );
  }
}
