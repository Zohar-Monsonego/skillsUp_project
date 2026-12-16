// Owner: Dev A (א)

import LoginForm from './LoginForm.jsx';
import RegisterForm from './RegisterForm.jsx';
import styles from './AuthPage.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function AuthPage() {
  return (
    <main className={`page ${styles.root}`}>
      <h1>Login and Register</h1>
      <LoginForm />
      <RegisterForm />
    </main>
  );
}
