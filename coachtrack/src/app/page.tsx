import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <div className="flex flex-col items-center gap-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white">
            CT
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              CoachTrack
            </h1>
            <p className="mt-3 max-w-md text-balance text-ink-soft">
              Fee tracking, attendance and a read-only parent view — built
              for one teacher running one batch, not a school-wide LMS.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link href="/login" className={buttonClass({ size: "md" })}>
            Teacher login
          </Link>
          <Link href="/signup" className={buttonClass({ variant: "outline", size: "md" })}>
            Create account
          </Link>
        </div>

        <dl className="grid w-full max-w-lg grid-cols-3 gap-4 pt-4 text-left">
          {[
            ["Fees", "Auto-flag overdue, one-tap reminders"],
            ["Attendance", "Daily marking, 30-day trend"],
            ["Parent view", "No login, just a private link"],
          ].map(([term, desc]) => (
            <div key={term} className="rounded-lg border border-border-soft bg-surface p-3">
              <dt className="text-xs font-semibold text-primary">{term}</dt>
              <dd className="mt-1 text-xs text-ink-soft">{desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}
