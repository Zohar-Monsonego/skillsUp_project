// Owner: Dev C (ג)

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import Button from './Button.jsx';
import styles from './Modal.module.css';

// The browser's <dialog> already closes on Esc and keeps the focus inside.
export default function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} className={styles.modal} onClose={onClose} aria-label={title}>
      <div className={styles.header}>
        <h2>{title}</h2>
        <Button variant="icon" aria-label="Close" onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
