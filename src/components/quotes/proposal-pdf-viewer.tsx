"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type ProposalPdfViewerProps = {
  blob: Blob;
  className?: string;
};

export function ProposalPdfViewer({ blob, className }: ProposalPdfViewerProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  if (!objectUrl) {
    return null;
  }

  return (
    <div className={cn("relative min-h-0 flex-1 bg-[#525659]", className)}>
      <iframe
        title="Proposal preview"
        src={`${objectUrl}#toolbar=1&navpanes=0&scrollbar=1&zoom=100`}
        className="absolute inset-0 h-full w-full border-0 bg-[#525659]"
      />
    </div>
  );
}
