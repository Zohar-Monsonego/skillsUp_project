// Owner: Dev A (א)

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { PATHS } from '../../constants.js';
import CopyButton from './CopyButton.jsx';
import DeleteProgramModal from './DeleteProgramModal.jsx';
import styles from './Programs.module.css';

// A card for each program: numbers, join code, Copy, Edit and Delete.
// The program pages themselves (create and edit) belong to Dev B. Here we only link to them.
export default function Programs({ programs }) {
  const navigate = useNavigate();
  // The program whose delete window is open, or null
  const [programToDelete, setProgramToDelete] = useState(null);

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

                  <CopyButton text={program.joinCode} />

                  <Button
                    variant="secondary"
                    onClick={() => navigate(PATHS.editProgram(program._id))}
                  >
                    <Pencil size={20} aria-hidden="true" /> Edit
                  </Button>

                  <Button
                    variant="iconDanger"
                    aria-label={`Delete ${program.name}`}
                    title="Delete program"
                    onClick={() => setProgramToDelete(program)}
                  >
                    <Trash2 size={20} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {/* A new key for each program, so the typed code starts empty every time */}
      {programToDelete && (
        <DeleteProgramModal
          key={programToDelete._id}
          program={programToDelete}
          onClose={() => setProgramToDelete(null)}
        />
      )}
    </section>
  );
}
