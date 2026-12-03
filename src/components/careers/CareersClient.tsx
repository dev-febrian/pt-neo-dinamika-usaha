"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileUp,
  MapPin,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { WordRevealHeading } from "@/components/motion/WordRevealHeading";
import { COPY, useLocale } from "@/lib/i18n";
import type { JobPostingDTO } from "@/lib/types";

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface CareersClientProps {
  companyName: string;
  emailMarketing: string;
  careersEnabled: boolean;
  jobs: JobPostingDTO[];
  initialSlug?: string;
}

export function CareersClient({
  companyName,
  emailMarketing,
  careersEnabled,
  jobs,
  initialSlug,
}: CareersClientProps) {
  const { locale } = useLocale();
  const tc = COPY[locale].careersPage;

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("ALL");

  const departments = useMemo(() => {
    const set = new Set(jobs.map((j) => j.department));
    return ["ALL", ...Array.from(set)];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchDept = department === "ALL" || job.department === department;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [jobs, department, search]);

  const defaultSelected =
    jobs.find((j) => j.slug === initialSlug)?.id ?? filteredJobs[0]?.id ?? "";

  const [selectedJobId, setSelectedJobId] = useState<string>(defaultSelected);

  const activeJob =
    filteredJobs.find((j) => j.id === selectedJobId) ?? filteredJobs[0] ?? null;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [yearsExperience, setYearsExperience] = useState("2");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeJob) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("jobId", activeJob.id);
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("currentLocation", currentLocation);
      formData.append("yearsExperience", yearsExperience);
      formData.append("coverLetter", coverLetter);
      if (portfolioUrl.trim()) {
        formData.append("portfolioUrl", portfolioUrl.trim());
      }
      if (cvFile) {
        formData.append("cv", cvFile);
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || tc.errorFallback });
      } else {
        setFeedback({
          type: "success",
          text: `${tc.successPrefix} "${activeJob.title}" ${tc.successSuffix}`,
        });
        setFullName("");
        setEmail("");
        setPhone("");
        setCurrentLocation("");
        setYearsExperience("2");
        setPortfolioUrl("");
        setCoverLetter("");
        setCvFile(null);
      }
    } catch {
      setFeedback({ type: "error", text: tc.networkError });
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20";

  return (
    <>
      <section className="ndu-hero-aurora relative overflow-hidden pb-20 pt-28 text-white lg:pb-24 lg:pt-36">
        <div className="editorial-dots pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC]">
            {tc.eyebrow}
          </p>
          <WordRevealHeading
            key={`careers-h1-${locale}`}
            as="h1"
            immediate
            text={`${tc.headingPrefix} ${companyName}`}
            className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
            {tc.subtitle}
          </p>
        </div>
      </section>

      {!careersEnabled ? (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="card-executive rounded-3xl p-10">
            <p className="text-lg font-bold text-[#0B2C5F]">{tc.closedTitle}</p>
            <p className="mt-2 text-sm text-slate-600">
              {tc.closedSubtitle} ({emailMarketing})
            </p>
          </div>
        </div>
      ) : (
        <div className="mx-auto -mt-10 max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          {/* Overlapping Crisp White Search & Filter Bar */}
          <div className="relative z-10 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-lg shadow-[#0B2C5F]/10 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label={tc.searchLabel}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tc.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0B1F3A] placeholder-slate-400 transition focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/20"
              />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={tc.allDepartments}>
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  aria-pressed={department === dept}
                  onClick={() => setDepartment(dept)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                    department === dept
                      ? "ndu-gradient-primary text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-[#0D62B2]/40 hover:text-[#0B2C5F]"
                  }`}
                >
                  {dept === "ALL" ? tc.allDepartments : dept}
                </button>
              ))}
            </div>
          </div>

          {/* Main Split View */}
          {filteredJobs.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-12 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
              <p className="mt-4 text-base font-bold text-[#0B2C5F]">{tc.noMatchTitle}</p>
              <p className="mt-1 text-sm text-slate-600">{tc.noMatchDesc}</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 lg:grid-cols-12">
              {/* Job List */}
              <div className="space-y-3.5 lg:col-span-5">
                {filteredJobs.map((job, idx) => {
                  const selected = activeJob?.id === job.id;
                  return (
                    <motion.button
                      key={job.id}
                      type="button"
                      aria-current={selected ? "true" : undefined}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.14 }}
                      transition={{ duration: 0.65, delay: idx * 0.08, ease: EXECUTIVE_EASE }}
                      whileHover={{
                        y: -4,
                        scale: 1.008,
                        transition: { duration: 0.35, ease: EXECUTIVE_EASE },
                      }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        setSelectedJobId(job.id);
                        setFeedback(null);
                      }}
                      className={`w-full rounded-2xl border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                        selected
                          ? "border-[#0D62B2] bg-white shadow-lg shadow-[#0B2C5F]/10 ring-1 ring-[#0D62B2]/20"
                          : "border-slate-200 bg-white hover:border-[#0D62B2]/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="rounded-full bg-[#EBF3FA] px-3 py-1 font-bold text-[#0D62B2]">
                          {job.department}
                        </span>
                        <span className="font-semibold text-slate-600">
                          {job.employmentType.replace("_", " ")}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-extrabold text-[#0B2C5F]">{job.title}</h2>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#22A7E0]" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0D62B2]" />
                          {job.experienceLevel}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Detail + Application Form */}
              {activeJob && (
                <div className="space-y-6 lg:col-span-7">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeJob.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.5, ease: EXECUTIVE_EASE }}
                      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-[#EBF3FA] px-3 py-1 font-bold text-[#0D62B2]">
                          {activeJob.department}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-600">
                          {activeJob.employmentType.replace("_", " ")}
                        </span>
                        {activeJob.salaryRange && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
                            {activeJob.salaryRange}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-4 text-2xl font-extrabold text-[#0B2C5F] sm:text-3xl">
                        {activeJob.title}
                      </h2>
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 text-[#22A7E0]" />
                        {activeJob.location} · {tc.experienceLabel}: {activeJob.experienceLevel}
                      </p>

                      <p className="mt-5 text-sm leading-relaxed text-slate-600">
                        {activeJob.summary}
                      </p>

                      <div className="mt-6 space-y-5 border-t border-slate-100 pt-6">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0D62B2]">
                            {tc.responsibilities}
                          </h3>
                          <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            {activeJob.responsibilities.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22A7E0]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0D62B2]">
                            {tc.requirements}
                          </h3>
                          <ul className="mt-3 space-y-2 text-sm text-slate-600">
                            {activeJob.requirements.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D62B2]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {activeJob.benefits.length > 0 && (
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0D62B2]">
                              {tc.benefits}
                            </h3>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {activeJob.benefits.map((b) => (
                                <span
                                  key={b}
                                  className="rounded-full border border-slate-200 bg-[#F4F7FB] px-3.5 py-1.5 text-xs font-semibold text-[#0B2C5F]"
                                >
                                  {b}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Application Form */}
                  <form
                    onSubmit={handleApply}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#0B2C5F]">
                          {tc.applyPrefix} {activeJob.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">{tc.privacyNote}</p>
                      </div>
                      <ShieldCheck className="hidden h-6 w-6 shrink-0 text-[#0D62B2] sm:block" />
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="career-fullName"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.fullName}
                        </label>
                        <input
                          id="career-fullName"
                          required
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-email"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.email}
                        </label>
                        <input
                          id="career-email"
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-phone"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.phone}
                        </label>
                        <input
                          id="career-phone"
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+62 812-xxxx-xxxx"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-location"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.currentLocation}
                        </label>
                        <input
                          id="career-location"
                          required
                          type="text"
                          value={currentLocation}
                          onChange={(e) => setCurrentLocation(e.target.value)}
                          placeholder={tc.fields.locationPlaceholder}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-experience"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.yearsExperience}
                        </label>
                        <input
                          id="career-experience"
                          required
                          type="number"
                          min={0}
                          max={50}
                          value={yearsExperience}
                          onChange={(e) => setYearsExperience(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="career-portfolio"
                          className="mb-1.5 block text-xs font-bold text-slate-700"
                        >
                          {tc.fields.portfolioUrl}
                        </label>
                        <input
                          id="career-portfolio"
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="career-cv"
                        className="mb-1.5 block text-xs font-bold text-slate-700"
                      >
                        {tc.fields.uploadCv}
                      </label>
                      <label
                        htmlFor="career-cv"
                        className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-[#0D62B2]/45 bg-[#F4F7FB] px-4 py-3 text-sm text-slate-600 transition focus-within:border-[#0D62B2] focus-within:ring-2 focus-within:ring-[#0D62B2]/25 hover:border-[#0D62B2]"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <FileUp className="h-4 w-4 text-[#0D62B2]" />
                          {cvFile
                            ? `${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)`
                            : tc.fields.uploadPlaceholder}
                        </span>
                        <input
                          id="career-cv"
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                        />
                        <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-[#0B2C5F] shadow-sm">
                          {tc.fields.browse}
                        </span>
                      </label>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="career-coverLetter"
                        className="mb-1.5 block text-xs font-bold text-slate-700"
                      >
                        {tc.fields.coverLetter}
                      </label>
                      <textarea
                        id="career-coverLetter"
                        required
                        rows={4}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder={tc.fields.coverPlaceholder}
                        className={inputClass}
                      />
                    </div>

                    {feedback && (
                      <div
                        role={feedback.type === "error" ? "alert" : "status"}
                        aria-live="polite"
                        className={`mt-4 rounded-xl border p-3.5 text-sm font-medium ${
                          feedback.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-rose-200 bg-rose-50 text-rose-800"
                        }`}
                      >
                        {feedback.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="ndu-gradient-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0B2C5F]/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {submitting ? tc.submitting : tc.submit}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
