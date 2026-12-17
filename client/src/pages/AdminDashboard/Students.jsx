// Owner: Dev A (א)

import { formatScore } from '../../constants.js';
import ProgramSelect from './ProgramSelect.jsx';
import useAnalytics from './useAnalytics.js';
import styles from './Students.module.css';

// TODO: Table: name, average, mastery and a Report button.
// For now only names and averages, to show that the selected program's data arrives.
export default function Students({ programs, selectedProgram, onSelectProgram }) {
  const analyticsQuery = useAnalytics(selectedProgram._id);

  return (
    <section className={`stack ${styles.root}`}>
      <div className="row-between">
        <h1>Students</h1>
        <ProgramSelect
          programs={programs}
          selectedProgram={selectedProgram}
          onSelectProgram={onSelectProgram}
        />
      </div>
      {renderContent()}
    </section>
  );

  function renderContent() {
    if (analyticsQuery.isPending) return <p className="muted">Loading students...</p>;
    if (analyticsQuery.isError) {
      return <p className="message message-error">{analyticsQuery.error.message}</p>;
    }

    const { students } = analyticsQuery.data;
    if (students.length === 0) {
      return <p className="muted">No students joined this program yet.</p>;
    }

    return (
      <ul>
        {students.map((student) => (
          <li key={student._id}>
            {student.name}: {formatScore(student.average)}
          </li>
        ))}
      </ul>
    );
  }
}
