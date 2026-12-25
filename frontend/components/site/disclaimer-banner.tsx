import { AlertTriangle } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <div
      role="note"
      aria-label="Research prototype disclaimer"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-amber-900"
    >
      <p className="mx-auto flex max-w-7xl items-start gap-2 text-xs leading-relaxed sm:items-center sm:px-6 lg:px-8">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" aria-hidden />
        <span>
          <strong>Research prototype:</strong> all figures shown are clearly
          labelled mock data for demonstration only — no real AI predictions
          are produced yet.
        </span>
      </p>
    </div>
  );
}
