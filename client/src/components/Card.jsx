// Owner: Dev C (ג)

import styles from './Card.module.css';

// highlight: the purple card, as in "Recommended training"
export default function Card({ highlight = false, children }) {
  return <div className={`${styles.card} ${highlight ? styles.highlight : ''}`}>{children}</div>;
}
