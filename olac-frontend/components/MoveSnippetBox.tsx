'use client';

import { useState } from 'react';

interface MoveSnippetBoxProps {
  snippet: string;
}

export default function MoveSnippetBox({ snippet }: MoveSnippetBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300">Move Snippet</h3>
        <button
          onClick={handleCopy}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm font-mono text-slate-200">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}

