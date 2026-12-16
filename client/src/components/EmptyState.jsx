// Owner: Dev C (ג)

import styles from './EmptyState.module.css';

// action: a <Button>, optional
export default function EmptyState({ title, text, action }) {
  return (
    <div className={styles.empty}>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}
