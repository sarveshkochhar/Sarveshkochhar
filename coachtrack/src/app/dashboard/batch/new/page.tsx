import { createBatch } from "../../actions";

export default function NewBatchPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-xl font-semibold">Create your batch</h1>
      <p className="mb-6 text-sm text-gray-600">
        One batch to start with -- you can add students next.
      </p>

      <form action={createBatch} className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-gray-700">Batch name</label>
          <input
            name="name"
            required
            placeholder="e.g. JEE Batch A"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Subject</label>
          <input
            name="subject"
            required
            placeholder="e.g. Physics"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Schedule</label>
          <input
            name="schedule"
            placeholder="e.g. Mon/Wed/Fri 5-7pm"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Create batch
        </button>
      </form>
    </div>
  );
}
