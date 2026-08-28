import { createBatch } from "../../actions";
import { Card, Field, buttonClass, inputClass } from "@/components/ui";

export default function NewBatchPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-xl font-semibold text-ink">Create your batch</h1>
      <p className="mb-6 text-sm text-ink-soft">
        One batch to start with — you can add students next.
      </p>

      <Card>
        <form action={createBatch} className="space-y-4">
          <Field label="Batch name">
            <input name="name" required placeholder="e.g. JEE Batch A" className={inputClass} />
          </Field>
          <Field label="Subject">
            <input name="subject" required placeholder="e.g. Physics" className={inputClass} />
          </Field>
          <Field label="Schedule">
            <input name="schedule" placeholder="e.g. Mon/Wed/Fri 5-7pm" className={inputClass} />
          </Field>
          <button type="submit" className={buttonClass({ className: "w-full" })}>
            Create batch
          </button>
        </form>
      </Card>
    </div>
  );
}
