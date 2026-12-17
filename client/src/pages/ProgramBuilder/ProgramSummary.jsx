// Owner: Dev B (ב)

import styles from "./ProgramSummary.module.css";

// TODO: Topics, skills, target score and number of questions.
export default function ProgramSummary({ joinCode }) {
  return (
    <div className="stack">
      <h2>Program summary</h2>
      {joinCode && (
        <p>
          Join code: <span className="join-code">{joinCode}</span>
        </p>
      )}
    </div>
  );
}
