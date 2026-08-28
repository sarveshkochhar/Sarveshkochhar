"use client";

import { useState, useTransition } from "react";
import { getParentLinkAction } from "./actions";
import { buttonClass } from "@/components/ui";

export function ParentLinkButton({ studentId }: { studentId: string }) {
  const [isPending, startTransition] = useTransition();
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleClick() {
    startTransition(async () => {
      const url = await getParentLinkAction(studentId);
      setLink(url);
    });
  }

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (link) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <code className="max-w-[200px] truncate rounded-md bg-[var(--color-border-soft)] px-2 py-1 text-xs text-ink-soft">
          {link}
        </code>
        <button onClick={copy} className="font-medium text-primary hover:underline">
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    );
  }

  return (
    <button onClick={handleClick} disabled={isPending} className={buttonClass({ variant: "outline", size: "sm" })}>
      {isPending ? "Generating…" : "Get parent link"}
    </button>
  );
}
