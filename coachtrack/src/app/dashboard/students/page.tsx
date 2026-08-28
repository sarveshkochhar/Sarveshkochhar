import { redirect } from "next/navigation";
import { getCurrentBatch, getStudents } from "@/lib/data";
import { addStudent } from "./actions";
import { ParentLinkButton } from "./ParentLinkButton";

export default async function StudentsPage() {
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const students = await getStudents(batch.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Students</h1>
        <p className="text-sm text-gray-600">{batch.name}</p>
      </div>

      <details className="rounded-md border border-gray-200 bg-white p-4" open={students.length === 0}>
        <summary className="cursor-pointer text-sm font-medium">+ Add a student</summary>
        <form action={addStudent} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input type="hidden" name="batch_id" value={batch.id} />
          <input
            name="name"
            required
            placeholder="Student name"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="parent_name"
            required
            placeholder="Parent name"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="parent_phone"
            required
            placeholder="Parent phone"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            Add student
          </button>
        </form>
      </details>

      {students.length === 0 ? (
        <p className="rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-600">
          No students yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-2">Student</th>
                <th className="px-4 py-2">Parent</th>
                <th className="px-4 py-2">Phone</th>
                <th className="px-4 py-2">Parent view</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">{s.parent_name}</td>
                  <td className="px-4 py-3">{s.parent_phone}</td>
                  <td className="px-4 py-3">
                    <ParentLinkButton studentId={s.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
