import { NextRequest, NextResponse } from "next/server";
import { verifyCertificateByNumber } from "@/lib/data-store";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, {
    bucket: "cert_verify",
    limit: 25,
    windowMs: 15 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan verifikasi. Coba lagi beberapa menit lagi." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const { searchParams } = new URL(request.url);
  const number = (searchParams.get("number") ?? "").trim().toUpperCase();

  if (!number || number.length < 5 || number.length > 48 || !/^[A-Z0-9\-/]+$/.test(number)) {
    return NextResponse.json(
      { error: "Format nomor sertifikat tidak valid. Contoh: NDU-2026-DS-0842" },
      { status: 400 }
    );
  }

  const cert = await verifyCertificateByNumber(number);
  if (!cert) {
    return NextResponse.json({ found: false, certificate: null }, { status: 404 });
  }

  // Return strictly public verification metadata (no sensitive client PII)
  return NextResponse.json({
    found: true,
    certificate: {
      certificateNo: cert.certificateNo,
      status: cert.status,
      serviceType: cert.serviceType,
      vesselOrBatch: cert.vesselOrBatch,
      commodity: cert.commodity,
      portLocation: cert.portLocation,
      issuedDate: cert.issuedDate,
    },
  });
}
