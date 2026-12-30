// Owner: Dev C (ג)
// A small label that appears above its child on hover, and on keyboard focus too.
// It only shows what the child's own aria-label already says, so screen readers skip it.
//   <Tooltip text="Practice this topic"><Button ...>...</Button></Tooltip>

import styles from './Tooltip.module.css';

export default function Tooltip({ text, children }) {
  return (
    <span className={styles.wrap}>
      {children}
      <span className={styles.tip} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
