// Owner: Dev A (א)

import { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import Button from '../../components/Button.jsx';

// How long "Copied" stays on the button
const COPIED_MS = 2000;

// Copies text, for example a join code, and shows "Copied" for a moment
export default function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The browser blocked the clipboard. The text is still on the screen.
    }
  }

  return (
    <Button variant="secondary" onClick={copy}>
      {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}
