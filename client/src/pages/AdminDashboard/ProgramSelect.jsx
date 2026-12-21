// Owner: Dev A (א)

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './ProgramSelect.module.css';

// Choosing a program, shared by Overview, Students and AI Assistant.
// Our own list instead of <select>, because the browser's list cannot be styled.
// Keyboard: Enter, Space or the arrows open it, the arrows move, Enter picks, Escape closes.
export default function ProgramSelect({ programs, selectedProgram, onSelectProgram }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const optionId = (index) => `${id}-option-${index}`;

  const selectedIndex = Math.max(
    programs.findIndex((program) => program._id === selectedProgram._id),
    0
  );

  // A click anywhere outside closes the list
  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [open]);

  function openList() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function pick(index) {
    onSelectProgram(programs[index]._id);
    setOpen(false);
    buttonRef.current.focus();
  }

  function handleKeyDown(event) {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }

    const last = programs.length - 1;
    const moves = {
      ArrowDown: () => setActiveIndex((index) => Math.min(index + 1, last)),
      ArrowUp: () => setActiveIndex((index) => Math.max(index - 1, 0)),
      Home: () => setActiveIndex(0),
      End: () => setActiveIndex(last),
      Enter: () => pick(activeIndex),
      ' ': () => pick(activeIndex),
      Escape: () => setOpen(false),
    };

    if (event.key === 'Tab') {
      setOpen(false);
    } else if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]();
    }
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <span id={labelId} className={styles.label}>
        Program
      </span>

      <div className={styles.control}>
        <button
          ref={buttonRef}
          type="button"
          className={`${styles.button} ${open ? styles.buttonOpen : ''}`}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={labelId}
          aria-activedescendant={open ? optionId(activeIndex) : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={handleKeyDown}
        >
          <span className={styles.value}>{selectedProgram.name}</span>
          <ChevronDown
            size={20}
            className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
            aria-hidden="true"
          />
        </button>

        {open && (
          <ul id={listId} role="listbox" aria-labelledby={labelId} className={styles.list}>
            {programs.map((program, index) => {
              const selected = index === selectedIndex;
              return (
                <li
                  key={program._id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={selected}
                  className={`${styles.option} ${index === activeIndex ? styles.active : ''} ${
                    selected ? styles.selected : ''
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  // mousedown and not click, so the button does not lose focus first
                  onMouseDown={(event) => {
                    event.preventDefault();
                    pick(index);
                  }}
                >
                  <span className={styles.value}>{program.name}</span>
                  {selected && <Check size={20} className={styles.check} aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
