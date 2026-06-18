import { AssessmentForm } from "@/components/assess/AssessmentForm";

export const metadata = {
  title: "Check an offer, VisaPath",
};

export default function AssessPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <div className="mb-7">
        <h1 className="text-2xl font-semibold text-ink">
          Let us look at your offer
        </h1>
        <p className="mt-2 text-ink-soft">
          A few quick questions. There is no right or wrong answer here, we are just
          mapping your offer against the current criteria.
        </p>
      </div>
      <AssessmentForm />
      <p className="mt-5 text-center text-xs text-ink-faint">
        Your answers are used to generate an estimate. This is not an official MOM
        determination.
      </p>
    </div>
  );
}
