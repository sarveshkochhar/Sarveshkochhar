import { redirect } from "next/navigation";
import { getAttendanceForDate, getCurrentBatch, getStudents } from "@/lib/data";
import { AttendanceToggle } from "./AttendanceToggle";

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
          <h1 className="text-xl font-semibold">Attendance</h1>
          <p className="text-sm text-gray-600">Tap present/absent for each student.</p>
        </div>
        <form className="flex items-center gap-2">
          <input
            type="date"
            name="date"
            defaultValue={date}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
          >
            Go
          </button>
        </form>
      </div>

      {students.length === 0 ? (
        <p className="rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-600">
          No students yet. Add students first.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-md border border-gray-200 bg-white">
          {students.map((s) => (
            <li key={s.id} className="flex items-center justify-between p-3">
              <span className="font-medium">{s.name}</span>
              <AttendanceToggle
                studentId={s.id}
                date={date}
                current={attendance[s.id]?.status ?? null}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
