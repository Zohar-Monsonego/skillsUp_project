// Owner: Dev A (א)

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { HOME_BY_ROLE } from '../../constants.js';
import Card from '../../components/Card.jsx';
import LoginForm from './LoginForm.jsx';
import RegisterForm from './RegisterForm.jsx';
import styles from './AuthPage.module.css';

// Step 1: the Google button (LoginForm). A registered user goes straight home.
// Step 2: only for a new user: choose a role, and a join code for a student (RegisterForm).
export default function AuthPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  // { credential, name, email } of a Google user who is not registered yet
  const [pending, setPending] = useState(null);

  if (loading) return <p className="page muted">Loading...</p>;
  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  function handleLoggedIn({ token, user: loggedIn }) {
    login(token, loggedIn);
    navigate(HOME_BY_ROLE[loggedIn.role], { replace: true });
  }

  return (
    <main className={`page ${styles.root}`}>
      <div className={styles.box}>
        <Card>
          <div className="stack">
            <div className={`row ${styles.logo}`}>
              <GraduationCap size={20} aria-hidden="true" />
              <span>
                skills<span className={styles.up}>Up</span>
              </span>
            </div>

            {pending ? (
              <RegisterForm
                pending={pending}
                onRegistered={handleLoggedIn}
                onCancel={() => setPending(null)}
              />
            ) : (
              <LoginForm onLoggedIn={handleLoggedIn} onNeedsRegistration={setPending} />
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
