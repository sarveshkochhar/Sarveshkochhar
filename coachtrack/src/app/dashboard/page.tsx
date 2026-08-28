import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getAttendanceLast30Days,
  getCurrentBatch,
  getFeesForBatch,
  getStudents,
  getTestScores,
} from "@/lib/data";
import { evaluateRisk } from "@/lib/risk";
import { Card, cx } from "@/components/ui";

export default async function DashboardOverviewPage() {
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const [students, fees, attendanceByStudent, scoresByStudent] = await Promise.all([
    getStudents(batch.id),
    getFeesForBatch(batch.id),
    getAttendanceLast30Days(batch.id),
    getTestScores(batch.id),
  ]);

  const risks = students
    .map((student) =>
      evaluateRisk({
        student,
        attendance: attendanceByStudent[student.id] ?? [],
        fees: fees.filter((f) => f.student_id === student.id),
        testScores: scoresByStudent[student.id] ?? [],
      })
    )
    .filter((r) => r.reasons.length > 0);

  const overdueCount = fees.filter((f) => f.status === "overdue").length;
  const pendingCount = fees.filter((f) => f.status === "pending").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">{batch.name}</h1>
        <p className="text-sm text-ink-soft">
          {batch.subject} · {students.length} student{students.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Students" value={students.length} />
        <StatCard label="Fees overdue" value={overdueCount} tone={overdueCount > 0 ? "danger" : "success"} />
        <StatCard label="Fees pending" value={pendingCount} tone="warning" />
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-base font-semibold text-ink">Needs attention</h2>
          {risks.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-semibold text-white">
              {risks.length}
            </span>
          )}
        </div>
        {risks.length === 0 ? (
          <Card className="text-sm text-ink-soft">No students flagged right now. Nice work.</Card>
        ) : (
          <ul className="space-y-2">
            {risks.map((r) => (
              <li key={r.student.id}>
                <Card className="border-[color:var(--color-danger)]/25 bg-danger-soft/40">
                  <div className="font-medium text-ink">{r.student.name}</div>
                  <ul className="mt-1.5 space-y-1">
                    {r.reasons.map((reason, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-sm text-[var(--color-danger-soft-text)]">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/dashboard/fees" className="font-medium text-primary hover:underline">
          Go to fee tracking →
        </Link>
        <Link href="/dashboard/attendance" className="font-medium text-primary hover:underline">
          Mark today&apos;s attendance →
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  const toneClass =
    tone === "danger"
      ? "text-[var(--color-danger-soft-text)]"
      : tone === "success"
        ? "text-[var(--color-success-soft-text)]"
        : tone === "warning"
          ? "text-[var(--color-warning-soft-text)]"
          : "text-ink";
  return (
    <Card>
      <div className="text-sm text-ink-soft">{label}</div>
      <div className={cx("mt-1 text-2xl font-semibold", toneClass)}>{value}</div>
    </Card>
  );
}
