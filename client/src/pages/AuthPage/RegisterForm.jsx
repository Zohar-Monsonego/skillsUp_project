// Owner: Dev A (א)

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { googleRegister } from '../../api/auth.api.js';
import { ROLES } from '../../constants.js';
import Button from '../../components/Button.jsx';
import styles from './RegisterForm.module.css';

// Shown only to a Google user who is not registered yet.
// pending: { credential, name, email }. The join code field is for a student only.
export default function RegisterForm({ pending, onRegistered, onCancel }) {
  const [role, setRole] = useState(ROLES.STUDENT);
  const [joinCode, setJoinCode] = useState('');

  const mutation = useMutation({ mutationFn: googleRegister, onSuccess: onRegistered });
  const isStudent = role === ROLES.STUDENT;

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate({
      credential: pending.credential,
      role,
      joinCode: isStudent ? joinCode : undefined,
    });
  }

  return (
    <form className={`stack ${styles.root}`} onSubmit={handleSubmit}>
      <h1>Hi {pending.name}</h1>
      <p className="muted">{pending.email}</p>

      <fieldset className={styles.roles}>
        <legend>I am a</legend>
        <div className="row">
          {[
            [ROLES.STUDENT, 'Student'],
            [ROLES.TEACHER, 'Teacher'],
          ].map(([value, label]) => (
            <label key={value} className={`${styles.role} ${role === value ? styles.selected : ''}`}>
              <input
                type="radio"
                name="role"
                value={value}
                checked={role === value}
                onChange={() => setRole(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {isStudent && (
        <div className="field">
          <label htmlFor="joinCode">Join code</label>
          <input
            id="joinCode"
            className="join-code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            autoComplete="off"
            required
          />
          <span className="hint">You get the code from your teacher.</span>
        </div>
      )}

      {mutation.error && <p className="message message-error">{mutation.error.message}</p>}

      <div className="row">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Signing up...' : 'Finish sign up'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={mutation.isPending}>
          Back
        </Button>
      </div>
    </form>
  );
}
