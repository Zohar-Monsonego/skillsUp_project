// Owner: Dev A (א)

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { deleteProgram } from '../../api/programs.api.js';
import { QUERY_KEYS } from '../../constants.js';
import styles from './DeleteProgramModal.module.css';

// "1 student" / "4 students"
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Asks before deleting a program. The delete button works only after the join code is typed,
// because the program's questions and its students' results are deleted with it.
export default function DeleteProgramModal({ program, onClose }) {
  const queryClient = useQueryClient();
  const [typed, setTyped] = useState('');

  const matches = typed.trim().toUpperCase() === program.joinCode;

  const deleteMutation = useMutation({
    mutationFn: () => deleteProgram(program._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.programs });
      queryClient.removeQueries({ queryKey: QUERY_KEYS.program(program._id) });
      onClose();
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    if (matches && !deleteMutation.isPending) deleteMutation.mutate();
  }

  return (
    <Modal open title="Delete program?" onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <p className={styles.lead}>
          You are about to delete <strong>{program.name}</strong>. Everything in it is deleted with
          it:
        </p>

        <ul className={styles.list}>
          <li>{count(program.topicsCount, 'topic')}, with their study texts and PDF files</li>
          <li>{count(program.questionsCount, 'question')}</li>
          {program.studentsCount > 0 && (
            <li>
              The results and progress of <strong>{count(program.studentsCount, 'student')}</strong>
              , who will no longer see this course
            </li>
          )}
        </ul>

        <p className={styles.warning}>This can&apos;t be undone.</p>

        <div className="field">
          <label htmlFor="confirm-code">
            Type the join code <span className={styles.code}>{program.joinCode}</span> to confirm
          </label>
          <input
            id="confirm-code"
            className={styles.input}
            autoComplete="off"
            placeholder={program.joinCode}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </div>

        {deleteMutation.isError && (
          <p className="message message-error">{deleteMutation.error.message}</p>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={deleteMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="dangerSolid"
            disabled={!matches || deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete program'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
