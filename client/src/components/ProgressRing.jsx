// Owner: Dev C (ג)

import styles from "./ProgressRing.module.css";

// TODO day 1: draw the ring with SVG, as in the mockup.
export default function ProgressRing({ value = 0, size = 144 }) {
  const circumference = 2 * Math.PI * 64;
  const filled = (circumference * value) / 100;
  return (
    <div className={styles.ring}>
      <svg width={size} height={size} viewBox="0 0 150 150">
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-turquoise)" />
            <stop offset="1" stopColor="var(--color-primary)" />
          </linearGradient>
        </defs>
        <circle
          cy={75}
          cx={75}
          r={64}
          fill="none"
          strokeWidth={11}
          stroke="var(--color-track)"
        />
        //the colorfull line in the circle
        <circle
          cy={75}
          cx={75}
          r={64}
          fill="none"
          strokeWidth={11}
          stroke="url(#ringGradient)"
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 75 75)"
        />
      </svg>
      <span style={{ fontSize: size * 0.2 }}>{value}%</span>
    </div>
  );
}
