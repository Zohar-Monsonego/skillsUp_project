// Owner: Dev A (א)

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GoogleLogin } from '@react-oauth/google';
import { ShieldCheck } from 'lucide-react';
import { googleLogin } from '../../api/auth.api.js';
import styles from './LoginForm.module.css';

// The "Sign in with Google" button. The same button is used to log in and to register:
// the server tells us whether this Google account is registered already.
// mode: 'login' | 'register'. Only the texts change: the server decides what happens next.
export default function LoginForm({ mode = 'login', onLoggedIn, onNeedsRegistration }) {
  const isRegister = mode === 'register';
  const [googleError, setGoogleError] = useState('');

  const mutation = useMutation({
    mutationFn: googleLogin,
    onSuccess: (data, credential) => {
      if (data.needsRegistration) {
        onNeedsRegistration({ credential, name: data.name, email: data.email });
      } else {
        onLoggedIn(data);
      }
    },
  });

  const error = googleError || mutation.error?.message;

  return (
    <section className={styles.root}>
      <div className={styles.heading}>
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p className="muted">
          {isRegister
            ? 'Sign up with Google, then choose your role.'
            : 'Log in with your Google account.'}
        </p>
      </div>

      <div className={styles.button}>
        <GoogleLogin
          onSuccess={({ credential }) => {
            setGoogleError('');
            mutation.mutate(credential);
          }}
          onError={() => setGoogleError('Google sign-in failed, please try again')}
          text={isRegister ? 'signup_with' : 'signin_with'}
          theme="filled_black"
          shape="pill"
          size="large"
          width="300"
        />
      </div>

      {mutation.isPending && <p className={`muted ${styles.status}`}>Signing in...</p>}
      {error && <p className="message message-error">{error}</p>}

      <div className={styles.divider} />

      <p className={styles.note}>
        <ShieldCheck size={16} aria-hidden="true" />
        {isRegister
          ? 'Already registered? Google will log you straight in.'
          : 'New here? After Google, you choose a role and you are in.'}
      </p>
    </section>
  );
}
