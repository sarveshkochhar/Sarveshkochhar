"use client";

import { useTransition } from "react";
import { markFeePaid } from "./actions";

export function MarkPaidButton({ feeId }: { feeId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => markFeePaid(feeId))}
      disabled={isPending}
      className="rounded-md bg-green-700 px-3 py-1 text-sm text-white hover:bg-green-800 disabled:opacity-50"
    >
      {isPending ? "Saving..." : "Mark paid"}
    </button>
  );
}
