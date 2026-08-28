import { redirect } from "next/navigation";
import { getCurrentBatch, getStudents, getTestScores } from "@/lib/data";
import { addTestScore } from "./actions";

export default async function ScoresPage() {
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const [students, scoresByStudent] = await Promise.all([
    getStudents(batch.id),
    getTestScores(batch.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Test scores</h1>
        <p className="text-sm text-gray-600">Log a test and see each student&apos;s recent trend.</p>
      </div>

      <details className="rounded-md border border-gray-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium">+ Log a test score</summary>
        <form action={addTestScore} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-5">
          <select
            name="student_id"
            required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
          >
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            name="test_name"
            required
            placeholder="Test name"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="score"
            type="number"
            min="0"
            step="0.5"
            required
            placeholder="Score"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="total_marks"
            type="number"
            min="1"
            step="0.5"
            required
            placeholder="Out of"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="date"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 sm:col-span-3"
          >
            Save score
          </button>
        </form>
      </details>

      <ul className="space-y-3">
        {students.map((s) => {
          const scores = (scoresByStudent[s.id] ?? []).slice(0, 5);
          return (
            <li key={s.id} className="rounded-md border border-gray-200 bg-white p-4">
              <div className="font-medium">{s.name}</div>
              {scores.length === 0 ? (
                <p className="mt-1 text-sm text-gray-500">No scores logged yet.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                  {scores.map((sc) => (
                    <li
                      key={sc.id}
                      className="rounded-md bg-gray-100 px-2 py-1"
                      title={new Date(sc.date).toLocaleDateString("en-IN")}
                    >
                      {sc.test_name}: {sc.score}/{sc.total_marks}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
