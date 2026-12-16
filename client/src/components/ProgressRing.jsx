// Owner: Dev C (ג)

import styles from './ProgressRing.module.css';

// TODO day 1: draw the ring with SVG, as in the mockup.
export default function ProgressRing({ value = 0 }) {
  return <div className={styles.ring}>{value}%</div>;
}
