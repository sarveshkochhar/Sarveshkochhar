import { redirect } from "next/navigation";
import { getCurrentBatch, getFeesForBatch, getStudents } from "@/lib/data";
import { addFee } from "./actions";
import { MarkPaidButton } from "./MarkPaidButton";
import { ReminderButton } from "./ReminderButton";

const STATUS_STYLES: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-gray-100 text-gray-700",
  overdue: "bg-red-100 text-red-800",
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
        <h1 className="text-xl font-semibold">Fee tracking</h1>
        <p className="text-sm text-gray-600">
          Fees auto-flag as overdue {batch.fee_overdue_grace_days} days past the due date.
        </p>
      </div>

      <details className="rounded-md border border-gray-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium">+ Add a fee record</summary>
        <form action={addFee} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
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
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="Amount (₹)"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <input
            name="due_date"
            type="date"
            required
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 sm:col-span-4"
          >
            Add fee
          </button>
        </form>
      </details>

      {fees.length === 0 ? (
        <p className="rounded-md border border-gray-200 bg-white p-4 text-sm text-gray-600">
          No fee records yet. Add one above.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-2">Student</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Due date</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee.id} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{fee.student?.name}</td>
                  <td className="px-4 py-3">₹{fee.amount}</td>
                  <td className="px-4 py-3">
                    {new Date(fee.due_date).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[fee.status]}`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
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
        </div>
      )}
    </div>
  );
}
