// Owner: Dev C (ג)

import styles from "./Sidebar.module.css";
import { GraduationCap, LogOut } from "lucide-react";

// TODO day 1: the logo at the top and Logout at the bottom, as in the mockup.
// items: [{ label, icon, onClick, active }], icon is a Lucide component, for example House
export default function Sidebar({ items = [], roleLabel, onLogout }) {
  return (
    <>
      <nav className={styles.sidebar} aria-label="Main">
        <div className={styles.logo}>
          <div className={styles.graduation_icon}>
            <GraduationCap size={34} />
          </div>
          <div className={styles.logo_text}>
            <p className={styles.skills_style}>
              skills<span className={styles.up_style}>Up</span>
            </p>
            <p className={styles.student_style}>{roleLabel}</p>
          </div>
        </div>

        {items.map(({ label, icon: Icon, onClick, active }) => (
          <button
            key={label}
            type="button"
            className={`${styles.item} ${active ? styles.active : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={onClick}
          >
            {Icon && <Icon size={20} aria-hidden="true" />}
            {label}
          </button>
        ))}

        <button
          type="button"
          className={`${styles.item} ${styles.logout}`}
          onClick={onLogout}
        >
          <LogOut size={20} /> Logout
        </button>
      </nav>
    </>
  );
}
