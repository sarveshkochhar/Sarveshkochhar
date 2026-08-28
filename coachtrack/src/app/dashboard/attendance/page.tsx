import { redirect } from "next/navigation";
import { getAttendanceForDate, getCurrentBatch, getStudents } from "@/lib/data";
import { AttendanceToggle } from "./AttendanceToggle";
import { Card, buttonClass, inputClass } from "@/components/ui";

export default async function AttendancePage(props: PageProps<"/dashboard/attendance">) {
  const searchParams = await props.searchParams;
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const date =
    typeof searchParams.date === "string"
      ? searchParams.date
      : new Date().toISOString().slice(0, 10);

  const [students, attendance] = await Promise.all([
    getStudents(batch.id),
    getAttendanceForDate(batch.id, date),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">Attendance</h1>
          <p className="text-sm text-ink-soft">Tap present/absent for each student.</p>
        </div>
        <form className="flex items-center gap-2">
          <input type="date" name="date" defaultValue={date} className={inputClass} />
          <button type="submit" className={buttonClass({ variant: "outline" })}>
            Go
          </button>
        </form>
      </div>

      {students.length === 0 ? (
        <Card className="text-sm text-ink-soft">No students yet. Add students first.</Card>
      ) : (
        <Card className="divide-y divide-border-soft p-0" padded={false}>
          {students.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-4">
              <span className="font-medium text-ink">{s.name}</span>
              <AttendanceToggle
                studentId={s.id}
                date={date}
                current={attendance[s.id]?.status ?? null}
              />
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
