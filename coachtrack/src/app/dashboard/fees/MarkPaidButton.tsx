"use client";

import { useTransition } from "react";
import { markFeePaid } from "./actions";
import { buttonClass } from "@/components/ui";

export function MarkPaidButton({ feeId }: { feeId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => markFeePaid(feeId))}
      disabled={isPending}
      className={buttonClass({ variant: "primary", size: "sm" })}
    >
      {isPending ? "Saving…" : "Mark paid"}
    </button>
  );
}
