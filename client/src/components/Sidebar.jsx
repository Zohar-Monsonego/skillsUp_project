// Owner: Dev C (ג)

import styles from './Sidebar.module.css';

// TODO day 1: the logo at the top and Logout at the bottom, as in the mockup.
// items: [{ label, icon, onClick, active }], icon is a Lucide component, for example House
export default function Sidebar({ items = [] }) {
  return (
    <nav className={styles.sidebar} aria-label="Main">
      {items.map(({ label, icon: Icon, onClick, active }) => (
        <button
          key={label}
          type="button"
          className={`${styles.item} ${active ? styles.active : ''}`}
          aria-current={active ? 'page' : undefined}
          onClick={onClick}
        >
          {Icon && <Icon size={20} aria-hidden="true" />}
          {label}
        </button>
      ))}
    </nav>
  );
}
