"use client";

import React, { useMemo } from "react";
import PathToResilienceOrbitalTimeline from "@/components/ui/path-to-resilience-orbital-timeline";
import { COPY, useLocale } from "@/lib/i18n";

export interface ProtocolStepItem {
  step: string;
  title: { en: string; id: string };
  summary: { en: string; id: string };
  tags: string[];
}

/**
 * Section #protocol — Connects PT. Neo Dinamika Usaha's bilingual 4-step protocol
 * to the clean PathToResilienceOrbitalTimeline UI component.
 */
export function ProtocolTimeline({ steps }: { steps: ProtocolStepItem[] }) {
  const { locale } = useLocale();
  const t = COPY[locale].protocol;

  const mappedSteps = useMemo(
    () =>
      steps.map((item) => ({
        title: item.title[locale],
        description: item.summary[locale],
        tags: item.tags,
      })),
    [steps, locale]
  );

  return (
    <PathToResilienceOrbitalTimeline
      id="protocol"
      eyebrow={t.eyebrow}
      title={t.heading}
      subtitle={t.subtitle}
      localeKey={locale}
      steps={mappedSteps}
    />
  );
}
