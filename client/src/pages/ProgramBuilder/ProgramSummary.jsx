// Owner: Dev B (ב)

import { useState } from 'react';
import { Check, Code, Copy, FileText, Layers, Target } from 'lucide-react';
import Button from '../../components/Button.jsx';
import styles from './ProgramSummary.module.css';

export default function ProgramSummary({ details }) {
  const [copied, setCopied] = useState(false);

  const skillsCount = details.topics.reduce((sum, topic) => sum + topic.skills.length, 0);
  const questionsCount = details.topics.reduce(
    (sum, topic) => sum + (topic.questionsCount ?? 0),
    0,
  );

  const rows = [
    { icon: Layers, text: `${details.topics.length} topics` },
    { icon: Code, text: `${skillsCount} skills` },
    { icon: Target, text: `Target score ${details.targetScore}%` },
    { icon: FileText, text: `${questionsCount} questions` },
  ];

  const copyCode = async () => {
    await navigator.clipboard.writeText(details.joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="stack">
      <div>
        <p className="muted">Program summary</p>
        <h2>{details.name}</h2>
      </div>

      <ul className={styles.rows}>
        {rows.map(({ icon: Icon, text }) => (
          <li key={text}>
            <Icon size={20} aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>

      {details.joinCode && (
        <div className="stack">
          <p>
            Join code: <span className="join-code">{details.joinCode}</span>
          </p>
          <Button variant="secondary" onClick={copyCode}>
            {copied ? (
              <Check size={20} aria-hidden="true" />
            ) : (
              <Copy size={20} aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      )}
    </div>
  );
}