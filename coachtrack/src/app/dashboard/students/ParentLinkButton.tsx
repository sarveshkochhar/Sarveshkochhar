"use client";

import { useState, useTransition } from "react";
import { getParentLinkAction } from "./actions";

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
        <code className="max-w-[220px] truncate rounded bg-gray-100 px-2 py-1">{link}</code>
        <button onClick={copy} className="text-gray-900 underline">
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
    >
      {isPending ? "Generating..." : "Get parent link"}
    </button>
  );
}
