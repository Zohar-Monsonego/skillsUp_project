// Owner: Dev A (א)

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GraduationCap, Presentation, KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';
import { googleRegister } from '../../api/auth.api.js';
import { ROLES } from '../../constants.js';
import styles from './RegisterForm.module.css';

const ROLE_OPTIONS = [
  [ROLES.STUDENT, 'Student', 'Practice skills', GraduationCap],
  [ROLES.TEACHER, 'Teacher', 'Build programs', Presentation],
];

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
    <form className={styles.root} onSubmit={handleSubmit}>
      <div className={styles.account}>
        <span className={styles.avatar} aria-hidden="true">
          {pending.name?.[0]?.toUpperCase()}
        </span>
        <span className={styles.accountText}>
          <strong>Hi {pending.name}</strong>
          <span className="muted">{pending.email}</span>
        </span>
      </div>

      <fieldset className={styles.roles}>
        <legend className={styles.label}>I am a</legend>
        <div className={styles.roleGrid}>
          {ROLE_OPTIONS.map(([value, label, text, Icon]) => (
            <label key={value} className={`${styles.role} ${role === value ? styles.selected : ''}`}>
              <input
                type="radio"
                name="role"
                value={value}
                checked={role === value}
                onChange={() => setRole(value)}
              />
              <span className={styles.roleIcon}>
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>{label}</strong>
                <span className={styles.roleText}>{text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {isStudent && (
        <div className="field">
          <label htmlFor="joinCode" className={styles.label}>
            Join code
          </label>
          <div className={styles.inputIcon}>
            <KeyRound size={16} aria-hidden="true" />
            <input
              id="joinCode"
              className="join-code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="The code you got from your teacher"
              autoComplete="off"
              required
            />
          </div>
        </div>
      )}

      {mutation.error && <p className="message message-error">{mutation.error.message}</p>}

      <button type="submit" className={styles.submit} disabled={mutation.isPending}>
        {mutation.isPending
          ? 'Signing up...'
          : `Create ${isStudent ? 'student' : 'teacher'} account`}
        {!mutation.isPending && <ArrowRight size={18} aria-hidden="true" />}
      </button>

      <button
        type="button"
        className={styles.back}
        onClick={onCancel}
        disabled={mutation.isPending}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Use another Google account
      </button>
    </form>
  );
}
