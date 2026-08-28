"use client";

import { useState, useTransition } from "react";
import { sendReminderAction } from "./actions";

export function ReminderButton({ feeId }: { feeId: string }) {
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  function handleClick() {
    startTransition(async () => {
      const result = await sendReminderAction(feeId);
      setToast(result.message);
      setTimeout(() => setToast(null), 3000);
    });
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={handleClick}
        disabled={isPending}
        className="rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
      >
        {isPending ? "Sending..." : "Send reminder"}
      </button>
      {toast && (
        <div className="absolute top-full left-1/2 z-10 mt-2 w-max -translate-x-1/2 rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white shadow-lg">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}
