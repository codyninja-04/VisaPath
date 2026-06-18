// Always visible on the result page, directly below the score. Clearly worded
// but not alarmist. This distinction has to be impossible to miss.
export function DisclaimerBanner() {
  return (
    <div className="rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">
      This is an informed estimate based on publicly available criteria. Only MOM
      can make the official decision on an S Pass application.
    </div>
  );
}
