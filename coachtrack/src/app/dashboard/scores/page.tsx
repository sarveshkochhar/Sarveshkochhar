import { redirect } from "next/navigation";
import { getCurrentBatch, getStudents, getTestScores } from "@/lib/data";
import { addTestScore } from "./actions";
import { Badge, Card, buttonClass, inputClass } from "@/components/ui";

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
        <h1 className="text-xl font-semibold text-ink">Test scores</h1>
        <p className="text-sm text-ink-soft">Log a test and see each student&apos;s recent trend.</p>
      </div>

      <Card className="p-0" padded={false}>
        <details>
          <summary className="cursor-pointer px-5 py-4 text-sm font-medium text-ink">
            + Log a test score
          </summary>
          <form action={addTestScore} className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-5">
            <select name="student_id" required className={inputClass + " sm:col-span-2"}>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input name="test_name" required placeholder="Test name" className={inputClass} />
            <input
              name="score"
              type="number"
              min="0"
              step="0.5"
              required
              placeholder="Score"
              className={inputClass}
            />
            <input
              name="total_marks"
              type="number"
              min="1"
              step="0.5"
              required
              placeholder="Out of"
              className={inputClass}
            />
            <input
              name="date"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={inputClass + " sm:col-span-2"}
            />
            <button type="submit" className={buttonClass({ className: "sm:col-span-3" })}>
              Save score
            </button>
          </form>
        </details>
      </Card>

      <ul className="space-y-3">
        {students.map((s) => {
          const scores = (scoresByStudent[s.id] ?? []).slice(0, 5);
          return (
            <li key={s.id}>
              <Card>
                <div className="font-medium text-ink">{s.name}</div>
                {scores.length === 0 ? (
                  <p className="mt-1 text-sm text-ink-faint">No scores logged yet.</p>
                ) : (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {scores.map((sc) => (
                      <li key={sc.id} title={new Date(sc.date).toLocaleDateString("en-IN")}>
                        <Badge tone="primary">
                          {sc.test_name}: {sc.score}/{sc.total_marks}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
