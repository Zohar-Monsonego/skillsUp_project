// Owner: Dev C (ג)

import styles from './Button.module.css';

// variant: 'primary' | 'secondary' | 'danger' | 'dangerSolid' | 'icon' | 'iconPrimary' | 'iconDanger'
// An icon button must have an aria-label: <Button variant="icon" aria-label="Close">
export default function Button({ variant = 'primary', type = 'button', children, ...rest }) {
  return (
    <button type={type} className={`${styles.button} ${styles[variant]}`} {...rest}>
      {children}
    </button>
  );
}
