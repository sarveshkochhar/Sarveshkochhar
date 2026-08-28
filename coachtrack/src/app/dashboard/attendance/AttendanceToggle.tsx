"use client";

import { useTransition } from "react";
import { markAttendance } from "./actions";
import type { AttendanceStatus } from "@/lib/database.types";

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
        className={`rounded-md px-3 py-1 text-sm font-medium ${
          current === "present"
            ? "bg-green-700 text-white"
            : "border border-gray-300 text-gray-700 hover:bg-gray-100"
        }`}
      >
        Present
      </button>
      <button
        onClick={() => set("absent")}
        disabled={isPending}
        className={`rounded-md px-3 py-1 text-sm font-medium ${
          current === "absent"
            ? "bg-red-700 text-white"
            : "border border-gray-300 text-gray-700 hover:bg-gray-100"
        }`}
      >
        Absent
      </button>
    </div>
  );
}
