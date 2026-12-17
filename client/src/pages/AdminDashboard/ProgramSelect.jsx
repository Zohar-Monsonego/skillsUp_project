// Owner: Dev A (א)

import styles from './ProgramSelect.module.css';

// Choosing a program, shared by Overview and Students
export default function ProgramSelect({ programs, selectedProgram, onSelectProgram }) {
  return (
    <div className={`field ${styles.root}`}>
      <label htmlFor="program-select">Program</label>
      <select
        id="program-select"
        value={selectedProgram._id}
        onChange={(event) => onSelectProgram(event.target.value)}
      >
        {programs.map((program) => (
          <option key={program._id} value={program._id}>
            {program.name}
          </option>
        ))}
      </select>
    </div>
  );
}
