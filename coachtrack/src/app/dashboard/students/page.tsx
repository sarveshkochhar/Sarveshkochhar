import { redirect } from "next/navigation";
import { getCurrentBatch, getStudents } from "@/lib/data";
import { addStudent } from "./actions";
import { ParentLinkButton } from "./ParentLinkButton";
import { Card, buttonClass, inputClass } from "@/components/ui";

export default async function StudentsPage() {
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const students = await getStudents(batch.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Students</h1>
        <p className="text-sm text-ink-soft">{batch.name}</p>
      </div>

      <Card className="p-0" padded={false}>
        <details open={students.length === 0}>
          <summary className="cursor-pointer px-5 py-4 text-sm font-medium text-ink">
            + Add a student
          </summary>
          <form action={addStudent} className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-4">
            <input type="hidden" name="batch_id" value={batch.id} />
            <input name="name" required placeholder="Student name" className={inputClass} />
            <input name="parent_name" required placeholder="Parent name" className={inputClass} />
            <input name="parent_phone" required placeholder="Parent phone" className={inputClass} />
            <button type="submit" className={buttonClass()}>
              Add student
            </button>
          </form>
        </details>
      </Card>

      {students.length === 0 ? (
        <Card className="text-sm text-ink-soft">No students yet.</Card>
      ) : (
        <Card className="overflow-x-auto p-0" padded={false}>
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-[var(--color-border-soft)]/60 text-left text-ink-soft">
              <tr>
                <th className="px-5 py-2.5 font-medium">Student</th>
                <th className="px-5 py-2.5 font-medium">Parent</th>
                <th className="px-5 py-2.5 font-medium">Phone</th>
                <th className="px-5 py-2.5 font-medium">Parent view</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-border-soft last:border-0">
                  <td className="px-5 py-3 font-medium text-ink">{s.name}</td>
                  <td className="px-5 py-3 text-ink-soft">{s.parent_name}</td>
                  <td className="px-5 py-3 text-ink-soft">{s.parent_phone}</td>
                  <td className="px-5 py-3">
                    <ParentLinkButton studentId={s.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
