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
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{batch.name}</h1>
        <p className="text-sm text-gray-600">
          {batch.subject} · {students.length} students
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Students" value={students.length} />
        <StatCard label="Fees overdue" value={overdueCount} tone={overdueCount > 0 ? "bad" : "good"} />
        <StatCard label="Fees pending" value={pendingCount} />
      </div>

      <section>
        <h2 className="mb-2 text-lg font-semibold text-red-700">
          Needs attention {risks.length > 0 && `(${risks.length})`}
        </h2>
        {risks.length === 0 ? (
          <p className="rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-600">
            No students flagged right now. Nice work!
          </p>
        ) : (
          <ul className="space-y-2">
            {risks.map((r) => (
              <li
                key={r.student.id}
                className="rounded-md border border-red-200 bg-red-50 p-3"
              >
                <div className="font-medium text-red-900">{r.student.name}</div>
                <ul className="mt-1 list-inside list-disc text-sm text-red-800">
                  {r.reasons.map((reason, i) => (
                    <li key={i}>{reason}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex gap-3 text-sm">
        <Link href="/dashboard/fees" className="text-gray-900 underline">
          Go to fee tracking →
        </Link>
        <Link href="/dashboard/attendance" className="text-gray-900 underline">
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
  tone?: "neutral" | "good" | "bad";
}) {
  const toneClass =
    tone === "bad" ? "text-red-700" : tone === "good" ? "text-green-700" : "text-gray-900";
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <div className="text-sm text-gray-600">{label}</div>
      <div className={`text-2xl font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}
