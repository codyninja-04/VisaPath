"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SalaryInput } from "./SalaryInput";
import { QualificationPicker } from "./QualificationPicker";
import { SectorSelector } from "./SectorSelector";
import {
  COMPANY_SIZES,
  type CompanySize,
  type Qualification,
} from "@/types";

const STEPS = ["Salary", "Background", "The company"];

export function AssessmentForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qualifyingMin, setQualifyingMin] = useState<number | null>(null);

  const [jobTitle, setJobTitle] = useState("");
  const [salary, setSalary] = useState("");
  const [qualification, setQualification] = useState<Qualification | "">("");
  const [years, setYears] = useState("");
  const [sector, setSector] = useState("");
  const [nationality, setNationality] = useState("");
  const [companySize, setCompanySize] = useState<CompanySize>("unknown");

  useEffect(() => {
    // Surface the qualifying minimum as context next to the salary field.
    fetch("/api/rules")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.rules?.qualifying_salary_min) {
          setQualifyingMin(d.rules.qualifying_salary_min);
        }
      })
      .catch(() => {});
  }, []);

  function stepIsValid(): boolean {
    if (step === 0) {
      return jobTitle.trim().length > 0 && Number(salary) > 0;
    }
    if (step === 1) {
      return qualification !== "";
    }
    return sector.trim().length > 0 && nationality.trim().length > 0;
  }

  function next() {
    setError(null);
    if (!stepIsValid()) {
      setError("Please complete this step before continuing.");
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      submit();
    }
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_title: jobTitle.trim(),
          monthly_salary_sgd: Number(salary),
          highest_qualification: qualification,
          years_experience: Number(years) || 0,
          sector,
          nationality: nationality.trim(),
          company_size: companySize,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/assess/result/${data.id}`);
    } catch {
      setError("We could not reach the server. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-surface-sunken bg-surface-card p-6 md:p-8">
      <Progress step={step} />

      <div className="mt-7 min-h-[280px]">
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                What is the job title in the offer?
              </label>
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Software Engineer"
                className="w-full rounded-lg border border-surface-sunken bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
              />
            </div>
            <SalaryInput
              value={salary}
              onChange={setSalary}
              qualifyingMin={qualifyingMin}
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <QualificationPicker value={qualification} onChange={setQualification} />
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                Years of relevant work experience
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={years}
                onChange={(e) => setYears(e.target.value)}
                placeholder="e.g. 4"
                className="w-full rounded-lg border border-surface-sunken bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <SectorSelector value={sector} onChange={setSector} />
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                Your nationality
              </label>
              <input
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                placeholder="e.g. India"
                className="w-full rounded-lg border border-surface-sunken bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
              />
              <p className="mt-2 text-xs text-ink-faint">
                Nationality only feeds into quota mechanics as a system feature. It
                says nothing about you as a candidate.
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-ink">
                How large is the company?
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COMPANY_SIZES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCompanySize(c.value)}
                    className={`rounded-lg border px-3 py-2 text-sm transition ${
                      companySize === c.value
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-surface-sunken bg-surface-card text-ink-soft hover:border-brand-500"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-md bg-band-low/10 px-3 py-2 text-sm text-band-low">
          {error}
        </p>
      )}

      <div className="mt-7 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0 || submitting}
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink-soft disabled:opacity-40 enabled:hover:text-brand-600"
        >
          Back
        </button>
        <button
          type="button"
          onClick={next}
          disabled={submitting}
          className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting
            ? "Checking your offer…"
            : step === STEPS.length - 1
              ? "See my result"
              : "Continue"}
        </button>
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 flex-col gap-2">
            <div
              className={`h-1.5 rounded-full ${
                i <= step ? "bg-brand-500" : "bg-surface-sunken"
              }`}
            />
            <span
              className={`text-xs ${
                i <= step ? "text-brand-700" : "text-ink-faint"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
