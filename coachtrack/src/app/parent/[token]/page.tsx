import { notFound } from "next/navigation";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { attendancePercent } from "@/lib/risk";
import type { Attendance, Fee, Student, TestScore } from "@/lib/database.types";
import { Badge, type BadgeTone } from "@/components/ui";

const STATUS_TONE: Record<string, BadgeTone> = {
  paid: "success",
  pending: "neutral",
  overdue: "danger",
};

export default async function ParentViewPage(props: PageProps<"/parent/[token]">) {
  const { token } = await props.params;

  // Server-side lookup by unguessable token, using the service role so no
  // RLS policy for anonymous access is needed. Never do this client-side.
  const supabase = createServiceRoleClient();

  const { data: link } = await supabase
    .from("parent_links")
    .select("student_id")
    .eq("token", token)
    .maybeSingle();

  if (!link) notFound();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", link.student_id)
    .maybeSingle();

  if (!student) notFound();

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [{ data: attendance }, { data: fees }, { data: scores }] = await Promise.all([
    supabase
      .from("attendance")
      .select("*")
      .eq("student_id", student.id)
      .gte("date", since.toISOString().slice(0, 10)),
    supabase
      .from("fees")
      .select("*")
      .eq("student_id", student.id)
      .order("due_date", { ascending: false }),
    supabase
      .from("test_scores")
      .select("*")
      .eq("student_id", student.id)
      .order("date", { ascending: false })
      .limit(5),
  ]);

  const pct = attendancePercent((attendance as Attendance[]) ?? []);
  const feeList = (fees as Fee[]) ?? [];
  const latestFee = feeList[0];
  const scoreList = (scores as TestScore[]) ?? [];
  const studentRow = student as Student;

  return (
    <main className="min-h-screen bg-bg pb-8">
      <div className="bg-primary px-5 pt-8 pb-14 text-white">
        <span className="text-xs font-medium tracking-wide text-white/70 uppercase">
          CoachTrack
        </span>
        <h1 className="mt-1 text-2xl font-semibold">{studentRow.name}</h1>
      </div>

      <div className="mx-auto -mt-8 max-w-md space-y-4 px-4">
        <section className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
          <AttendanceRing percent={pct} />
          <div>
            <div className="text-sm font-medium text-ink-soft">Attendance</div>
            <div className="text-xs text-ink-faint">Last 30 days</div>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
          <h2 className="text-sm font-medium text-ink-soft">Fee status</h2>
          {latestFee ? (
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xl font-semibold text-ink">
                ₹{Number(latestFee.amount).toLocaleString("en-IN")}
              </span>
              <Badge tone={STATUS_TONE[latestFee.status]}>{latestFee.status}</Badge>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-faint">No fee records yet.</p>
          )}
          {feeList.length > 1 && (
            <ul className="mt-3 divide-y divide-border-soft border-t border-border-soft text-sm">
              {feeList.slice(1, 4).map((f) => (
                <li key={f.id} className="flex items-center justify-between py-2">
                  <span className="text-ink-soft">
                    {new Date(f.due_date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-medium text-ink">
                      ₹{Number(f.amount).toLocaleString("en-IN")}
                    </span>
                    <Badge tone={STATUS_TONE[f.status]}>{f.status}</Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]">
          <h2 className="text-sm font-medium text-ink-soft">Recent test scores</h2>
          {scoreList.length === 0 ? (
            <p className="mt-2 text-sm text-ink-faint">No scores logged yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {scoreList.map((s) => {
                const percent = Math.round((s.score / s.total_marks) * 100);
                return (
                  <li key={s.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-ink">{s.test_name}</span>
                      <span className="font-medium text-ink">
                        {s.score}/{s.total_marks}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-border-soft)]">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, Math.max(4, percent))}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <p className="pt-2 text-center text-xs text-ink-faint">
          This link is unique to {studentRow.name} — please don&apos;t share it.
        </p>
      </div>
    </main>
  );
}

function AttendanceRing({ percent }: { percent: number | null }) {
  const size = 64;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const value = percent ?? 0;
  const offset = circumference - (value / 100) * circumference;
  const ringColor =
    percent === null
      ? "var(--color-border)"
      : percent >= 75
        ? "var(--color-success)"
        : percent >= 50
          ? "var(--color-warning)"
          : "var(--color-danger)";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-border-soft)"
        strokeWidth={stroke}
      />
      {percent !== null && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      )}
      <text
        x="50%"
        y="50%"
        dy="0.35em"
        textAnchor="middle"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        className="fill-ink text-[15px] font-semibold"
      >
        {percent === null ? "—" : `${percent}%`}
      </text>
    </svg>
  );
}
