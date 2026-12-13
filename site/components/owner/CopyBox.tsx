"use client";

import { useState } from "react";

/** A piece of ready-made text with one big Copy button next to it. */
export function CopyBox({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="owner-copy">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold">{label}</span>
        <button
          type="button"
          className="stamp"
          onClick={() =>
            navigator.clipboard?.writeText(text).then(
              () => { setCopied(true); window.setTimeout(() => setCopied(false), 2500); },
              () => setCopied(false),
            )
          }
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <p className="mt-2 whitespace-pre-line">{text}</p>
      <span className="sr-only" role="status">{copied ? `${label} copied` : ""}</span>
    </div>
  );
}
