import Link from 'next/link';
import { FlaskConical, Sprout } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sprout className="h-4 w-4" aria-hidden />
              </span>
              <span className="font-bold">AgriSense</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Agriculture Stress Monitoring &amp; Anomaly Detection — Phase 1
              research prototype focused on wheat water-stress monitoring.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm" aria-label="Footer">
            {[
              ['Overview', '/'],
              ['Analyze', '/analyze'],
              ['Field Map', '/map'],
              ['History', '/history'],
              ['About', '/about'],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AgriSense · University research project</p>
          <p className="inline-flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden />
            Research prototype — not for operational farm decisions.
          </p>
        </div>
      </div>
    </footer>
  );
}
