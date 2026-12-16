// Owner: Dev A (א)

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GoogleLogin } from '@react-oauth/google';
import { googleLogin } from '../../api/auth.api.js';
import styles from './LoginForm.module.css';

// The "Sign in with Google" button. The same button is used to log in and to register:
// the server tells us whether this Google account is registered already.
export default function LoginForm({ onLoggedIn, onNeedsRegistration }) {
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
    <section className={`stack ${styles.root}`}>
      <h1>Welcome</h1>
      <p className="muted">Log in or sign up with your Google account.</p>

      <div className={styles.button}>
        <GoogleLogin
          onSuccess={({ credential }) => {
            setGoogleError('');
            mutation.mutate(credential);
          }}
          onError={() => setGoogleError('Google sign-in failed, please try again')}
          text="continue_with"
          theme="filled_black"
          shape="pill"
        />
      </div>

      {mutation.isPending && <p className="muted">Signing in...</p>}
      {error && <p className="message message-error">{error}</p>}
    </section>
  );
}
