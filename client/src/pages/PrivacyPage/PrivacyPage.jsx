// Public page, no login needed. Google's OAuth consent screen links here.

import { Link } from 'react-router';
import { PATHS } from '../../constants.js';
import styles from './PrivacyPage.module.css';

const UPDATED = 'December 24, 2026';

export default function PrivacyPage() {
  return (
    <main className={styles.root}>
      <article className={styles.card}>
        <Link to={PATHS.auth} className={styles.back}>
          ← Back to skillsUp
        </Link>

        <h1>Privacy Policy</h1>
        <p className={styles.muted}>Last updated: {UPDATED}</p>

        <p>
          skillsUp is a learning platform where teachers build practice programs and students
          answer quizzes to strengthen their skills. This page explains what information we
          collect and how we use it.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>From your Google account</strong>, when you sign in with Google: your name,
            email address, profile picture and Google account ID. We do not get your password
            and we do not access your Gmail, Drive or any other Google data.
          </li>
          <li>
            <strong>What you choose in the app</strong>: your role (teacher or student) and the
            programs you join.
          </li>
          <li>
            <strong>Learning activity</strong>: quiz answers, scores and skill progress.
          </li>
          <li>
            <strong>Content teachers upload</strong>, such as PDF files and questions.
          </li>
          <li>
            <strong>AI assistant messages</strong> you write in the chat.
          </li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To sign you in and keep your account.</li>
          <li>To show students their progress and show teachers the progress of their class.</li>
          <li>To answer your questions in the AI assistant.</li>
        </ul>
        <p>We do not sell your information and we do not use it for advertising.</p>

        <h2>Who else sees it</h2>
        <ul>
          <li>
            The teacher of a program sees the name, email and results of the students in it.
          </li>
          <li>
            Messages sent to the AI assistant are processed by OpenAI to generate a reply.
          </li>
          <li>
            Our data is stored with our hosting and database providers, only to run the app.
          </li>
        </ul>

        <h2>Your choices</h2>
        <p>
          You can ask us to delete your account and its data at any time. You can also remove
          skillsUp's access to your Google account from your{' '}
          <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">
            Google account settings
          </a>
          .
        </p>

        <h2>Contact</h2>
        <p>
          For any question or deletion request, write to{' '}
          <a href="mailto:skillsup.support@gmail.com">skillsup.support@gmail.com</a>.
        </p>
      </article>
    </main>
  );
}
