"use client";

import { useTransition } from "react";
import { markAttendance } from "./actions";
import type { AttendanceStatus } from "@/lib/database.types";
import { cx } from "@/components/ui";

export function AttendanceToggle({
  studentId,
  date,
  current,
}: {
  studentId: string;
  date: string;
  current: AttendanceStatus | null;
}) {
  const [isPending, startTransition] = useTransition();

  function set(status: AttendanceStatus) {
    startTransition(() => markAttendance(studentId, date, status));
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => set("present")}
        disabled={isPending}
        className={cx(
          "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
          current === "present"
            ? "bg-success text-white"
            : "border border-border text-ink-soft hover:bg-[var(--color-border-soft)]"
        )}
      >
        Present
      </button>
      <button
        onClick={() => set("absent")}
        disabled={isPending}
        className={cx(
          "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
          current === "absent"
            ? "bg-danger text-white"
            : "border border-border text-ink-soft hover:bg-[var(--color-border-soft)]"
        )}
      >
        Absent
      </button>
    </div>
  );
}
