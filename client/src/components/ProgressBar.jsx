// Owner: Dev C (ג)

import styles from "./ProgressBar.module.css";

// color: a token, for example SKILL_STATUS[status].color from constants.js
export default function ProgressBar({
  value = 0,
  label,
  color = "var(--gradient-progress)",
  height = 8,
}) {
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ height }}
    >
      <div
        className={styles.fill}
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  );
}
