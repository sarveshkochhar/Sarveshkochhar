"use client";

import { useState, useTransition } from "react";
import { sendReminderAction } from "./actions";
import { buttonClass } from "@/components/ui";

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
        className={buttonClass({ variant: "outline", size: "sm" })}
      >
        {isPending ? "Sending…" : "Send reminder"}
      </button>
      {toast && (
        <div className="absolute top-full left-1/2 z-10 mt-2 w-max -translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white shadow-lg">
          <span className="mr-1 text-[var(--color-success)]">✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}
