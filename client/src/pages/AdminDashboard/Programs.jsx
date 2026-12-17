// Owner: Dev A (א)

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Copy, Check, Pencil } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { PATHS } from '../../constants.js';
import styles from './Programs.module.css';

// How long "Copied" stays on the button
const COPIED_MS = 2000;

// A card for each program: numbers, join code, Copy and Edit.
// The program pages themselves (create and edit) belong to Dev B. Here we only link to them.
export default function Programs({ programs }) {
  const navigate = useNavigate();
  const [copiedId, setCopiedId] = useState(null);

  async function copyJoinCode(program) {
    try {
      await navigator.clipboard.writeText(program.joinCode);
      setCopiedId(program._id);
      setTimeout(() => setCopiedId(null), COPIED_MS);
    } catch {
      // The browser blocked the clipboard. The code is still on the screen.
    }
  }

  return (
    <section className={`stack ${styles.root}`}>
      <div className="row-between">
        <h1>Programs</h1>
        <Button onClick={() => navigate(PATHS.newProgram)}>
          <Plus size={20} aria-hidden="true" /> Create training program
        </Button>
      </div>

      <ul className={styles.list}>
        {programs.map((program) => (
          <li key={program._id}>
            <Card>
              <div className={styles.card}>
                <div className={styles.info}>
                  <h3 className={styles.name}>
                    {program.name}
                    {!program.published && <span className={styles.draft}>Draft</span>}
                  </h3>
                  <p className="muted">
                    {program.studentsCount} students, {program.topicsCount} topics,{' '}
                    {program.questionsCount} questions
                  </p>
                </div>

                <div className={styles.actions}>
                  <div className={styles.joinCode}>
                    <span className="hint">Join code</span>
                    <span className="join-code">{program.joinCode}</span>
                  </div>

                  <Button variant="secondary" onClick={() => copyJoinCode(program)}>
                    {copiedId === program._id ? (
                      <>
                        <Check size={20} aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={20} aria-hidden="true" /> Copy
                      </>
                    )}
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => navigate(PATHS.editProgram(program._id))}
                  >
                    <Pencil size={20} aria-hidden="true" /> Edit
                  </Button>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
