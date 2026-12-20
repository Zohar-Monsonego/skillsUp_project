// Owner: Dev A (א)

import { useNavigate } from 'react-router';
import { Plus, Pencil } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { PATHS } from '../../constants.js';
import CopyButton from './CopyButton.jsx';
import styles from './Programs.module.css';

// A card for each program: numbers, join code, Copy and Edit.
// The program pages themselves (create and edit) belong to Dev B. Here we only link to them.
export default function Programs({ programs }) {
  const navigate = useNavigate();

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
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
