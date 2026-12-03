import { NextResponse } from "next/server";
import { isDevPreviewFallbackAllowed, isPostgresConnected } from "@/lib/data-store";

export async function GET() {
  const postgresConnected = await isPostgresConnected();
  return NextResponse.json({
    status: postgresConnected || isDevPreviewFallbackAllowed() ? "ok" : "degraded",
    storage: postgresConnected ? "postgresql" : "dev-preview-fallback",
    timestamp: new Date().toISOString(),
  });
}
