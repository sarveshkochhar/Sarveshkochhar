import { notFound } from "next/navigation";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { attendancePercent } from "@/lib/risk";
import type { Attendance, Fee, Student, TestScore } from "@/lib/database.types";

const STATUS_STYLES: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-gray-100 text-gray-700",
  overdue: "bg-red-100 text-red-800",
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

  return (
    <main className="mx-auto min-h-screen max-w-md space-y-5 p-4">
      <header className="pt-2">
        <h1 className="text-xl font-semibold">{(student as Student).name}</h1>
        <p className="text-sm text-gray-600">CoachTrack parent view</p>
      </header>

      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-medium text-gray-600">Attendance (last 30 days)</h2>
        <p className="mt-1 text-3xl font-bold">{pct === null ? "—" : `${pct}%`}</p>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-medium text-gray-600">Fee status</h2>
        {latestFee ? (
          <div className="mt-1 flex items-center justify-between">
            <span className="text-lg font-semibold">₹{latestFee.amount}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[latestFee.status]}`}
            >
              {latestFee.status}
            </span>
          </div>
        ) : (
          <p className="mt-1 text-sm text-gray-500">No fee records yet.</p>
        )}
        {feeList.length > 1 && (
          <ul className="mt-3 space-y-1 text-sm text-gray-600">
            {feeList.slice(1, 4).map((f) => (
              <li key={f.id} className="flex justify-between">
                <span>{new Date(f.due_date).toLocaleDateString("en-IN")}</span>
                <span>
                  ₹{f.amount} · {f.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-medium text-gray-600">Recent test scores</h2>
        {scoreList.length === 0 ? (
          <p className="mt-1 text-sm text-gray-500">No scores logged yet.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {scoreList.map((s) => (
              <li key={s.id} className="flex justify-between">
                <span>{s.test_name}</span>
                <span className="font-medium">
                  {s.score}/{s.total_marks}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="pb-4 text-center text-xs text-gray-400">
        This link is unique to {(student as Student).name} -- please don&apos;t share it.
      </p>
    </main>
  );
}
