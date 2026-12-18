// Owner: Dev B (ב)

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Button from '../../components/Button.jsx';

export default function ProgramSummary({ joinCode }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="stack">
      <h2>Program summary</h2>
      {joinCode && (
        <>
          <p>
            Join code: <span className="join-code">{joinCode}</span>
          </p>
          <Button variant="secondary" onClick={copyCode}>
            {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </>
      )}
    </div>
  );
}