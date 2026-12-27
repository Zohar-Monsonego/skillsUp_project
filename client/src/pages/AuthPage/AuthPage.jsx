// Owner: Dev A (א)

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { GraduationCap, Target, Puzzle, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { HOME_BY_ROLE, PATHS } from '../../constants.js';
import LoginForm from './LoginForm.jsx';
import RegisterForm from './RegisterForm.jsx';
import styles from './AuthPage.module.css';

const FEATURES = [
  [Target, 'Personalized practice', 'Focused tools on your weaker skills'],
  [Puzzle, 'Modular and flexible', 'Any topic, skill, content and questions'],
  [BarChart3, 'Progress tracking', 'For every student and the whole class'],
];

// Step 1: the Google button (LoginForm). A registered user goes straight home.
// Step 2: only for a new user: choose a role (RegisterForm).
export default function AuthPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  // { credential, name, email } of a Google user who is not registered yet
  const [pending, setPending] = useState(null);
  // Which tab is open. Both use the same Google button; Register only changes the texts.
  const [tab, setTab] = useState('login');

  if (loading) return <p className="page muted">Loading...</p>;
  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  function handleLoggedIn({ token, user: loggedIn }) {
    login(token, loggedIn);
    navigate(HOME_BY_ROLE[loggedIn.role], { replace: true });
  }

  return (
    <main className={styles.root}>
      <section className={styles.hero}>
        <div className={styles.logo}>
          <GraduationCap size={26} aria-hidden="true" />
          <span>
            skills<span className={styles.up}>Up</span>
          </span>
        </div>

        <div className={styles.heroText}>
          <h1 className={styles.title}>
            Practice. Improve.
            <br />
            Master.
          </h1>
          <p className={styles.subtitle}>
            A training space your teacher builds, and that adapts to the skills you still need
            to strengthen.
          </p>

          <ul className={styles.features}>
            {FEATURES.map(([Icon, title, text]) => (
              <li key={title} className={styles.feature}>
                <span className={styles.featureIcon}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span>
                  <strong>{title}</strong>
                  <span className={styles.featureText}>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <svg
          className={styles.waves}
          viewBox="0 0 800 160"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${110 + i * 3} C 160 ${60 + i * 6}, 300 ${150 - i * 2}, 460 ${100 + i * 2} S 700 ${50 + i * 5}, 800 ${90 + i * 3}`}
              stroke={i % 3 === 0 ? 'var(--color-turquoise)' : 'var(--color-primary)'}
              strokeOpacity={0.15 + (i % 4) * 0.08}
              fill="none"
            />
          ))}
        </svg>
      </section>

      <section className={styles.panel}>
        <div className={styles.card}>
          <div className={styles.tabs} role="tablist" aria-label="Account step">
            <button
              type="button"
              role="tab"
              aria-selected={!pending && tab === 'login'}
              className={`${styles.tab} ${!pending && tab === 'login' ? styles.tabActive : ''}`}
              onClick={() => {
                setPending(null);
                setTab('login');
              }}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!!pending || tab === 'register'}
              className={`${styles.tab} ${pending || tab === 'register' ? styles.tabActive : ''}`}
              onClick={() => setTab('register')}
            >
              Register
            </button>
          </div>

          {pending ? (
            <RegisterForm
              pending={pending}
              onRegistered={handleLoggedIn}
              onCancel={() => setPending(null)}
            />
          ) : (
            <LoginForm
              mode={tab}
              onLoggedIn={handleLoggedIn}
              onNeedsRegistration={setPending}
            />
          )}
        </div>
        <Link to={PATHS.privacy} className={styles.privacy}>
          Privacy Policy
        </Link>
      </section>
    </main>
  );
}
