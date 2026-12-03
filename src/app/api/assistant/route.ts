import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getSiteSettings,
  incrementAiKnowledgeHit,
  listAiKnowledge,
  listJobs,
  recordAiChatLog,
  verifyCertificateByNumber,
} from "@/lib/data-store";
import {
  extractCertificateCode,
  generateScopedAssistantReply,
} from "@/lib/assistant/knowledge-engine";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const assistantRequestSchema = z.object({
  message: z.string().trim().min(1, "Pertanyaan tidak boleh kosong.").max(500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(3000),
      })
    )
    .max(8)
    .default([]),
});

export async function POST(request: NextRequest) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.reason }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "ndu_assistant",
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pesan ke asisten virtual. Mohon tunggu sebentar." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Pesan tidak valid." },
      { status: 400 }
    );
  }

  const { message, history } = parsed.data;
  const certCode = extractCertificateCode(message);

  const [{ data: settings }, publishedJobs, customKnowledge, matchedCertificate] =
    await Promise.all([
      getSiteSettings(),
      listJobs({ publicOnly: true }),
      listAiKnowledge(true),
      certCode ? verifyCertificateByNumber(certCode) : Promise.resolve(null),
    ]);

  const reply = await generateScopedAssistantReply(message, history, {
    settings,
    publishedJobs,
    customKnowledge,
    matchedCertificate,
  });

  // Self-maintenance telemetry: track custom KB usage & log every chat for Admin review
  if (reply.matchedKnowledgeId) {
    void incrementAiKnowledgeHit(reply.matchedKnowledgeId);
  }

  await recordAiChatLog({
    question: message,
    answerPreview: reply.answer,
    matchedTopic: reply.matchedTopic,
    inScope: reply.inScope,
    wasUnanswered: reply.wasUnanswered,
    locale: reply.locale,
    ipAddress: getClientIp(request),
  });

  return NextResponse.json(reply);
}
