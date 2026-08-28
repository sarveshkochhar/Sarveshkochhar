import { redirect } from "next/navigation";
import { getCurrentBatch, getFeesForBatch, getStudents } from "@/lib/data";
import { addFee } from "./actions";
import { MarkPaidButton } from "./MarkPaidButton";
import { ReminderButton } from "./ReminderButton";
import { Badge, Card, buttonClass, inputClass, type BadgeTone } from "@/components/ui";

const STATUS_TONE: Record<string, "success" | "neutral" | "danger"> = {
  paid: "success",
  pending: "neutral",
  overdue: "danger",
};

export default async function FeesPage() {
  const batch = await getCurrentBatch();
  if (!batch) redirect("/dashboard/batch/new");

  const [fees, students] = await Promise.all([
    getFeesForBatch(batch.id),
    getStudents(batch.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Fee tracking</h1>
        <p className="text-sm text-ink-soft">
          Fees auto-flag as overdue {batch.fee_overdue_grace_days} days past the due date.
        </p>
      </div>

      <Card className="p-0" padded={false}>
        <details>
          <summary className="cursor-pointer px-5 py-4 text-sm font-medium text-ink">
            + Add a fee record
          </summary>
          <form action={addFee} className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-4">
            <select name="student_id" required className={inputClass + " sm:col-span-2"}>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              name="amount"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="Amount (₹)"
              className={inputClass}
            />
            <input name="due_date" type="date" required className={inputClass} />
            <button type="submit" className={buttonClass({ className: "sm:col-span-4" })}>
              Add fee
            </button>
          </form>
        </details>
      </Card>

      {fees.length === 0 ? (
        <Card className="text-sm text-ink-soft">No fee records yet. Add one above.</Card>
      ) : (
        <Card className="overflow-x-auto p-0" padded={false}>
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-[var(--color-border-soft)]/60 text-left text-ink-soft">
              <tr>
                <th className="px-5 py-2.5 font-medium">Student</th>
                <th className="px-5 py-2.5 font-medium">Amount</th>
                <th className="px-5 py-2.5 font-medium">Due date</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee.id} className="border-b border-border-soft last:border-0">
                  <td className="px-5 py-3 font-medium text-ink">{fee.student?.name}</td>
                  <td className="px-5 py-3 text-ink-soft">₹{fee.amount}</td>
                  <td className="px-5 py-3 text-ink-soft">
                    {new Date(fee.due_date).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={STATUS_TONE[fee.status] as BadgeTone}>{fee.status}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-2">
                      {fee.status !== "paid" && (
                        <>
                          <MarkPaidButton feeId={fee.id} />
                          <ReminderButton feeId={fee.id} />
                        </>
                      )}
                    </div>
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
