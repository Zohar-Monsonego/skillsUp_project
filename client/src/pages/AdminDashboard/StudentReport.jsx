// Owner: Dev A (א)

import { useQuery } from '@tanstack/react-query';
import Modal from '../../components/Modal.jsx';
import ProgressBar from '../../components/ProgressBar.jsx';
import { getStudentReport } from '../../api/analytics.api.js';
import { QUERY_KEYS, SKILL_STATUS, formatScore } from '../../constants.js';
import { USE_DEMO_REPORT, demoReports, demoRequest } from './demoData.js';
import styles from './StudentReport.module.css';

function fetchReport(programId, studentId) {
  if (!USE_DEMO_REPORT) return getStudentReport(programId, studentId);
  const report = demoReports[studentId];
  if (!report) return Promise.reject(new Error('No demo report for this student'));
  return demoRequest(report);
}

// A window with the score of one student in every skill.
// student: the row from the Students table, or null when the window is closed.
export default function StudentReport({ programId, student, onClose }) {
  const reportQuery = useQuery({
    queryKey: QUERY_KEYS.studentReport(programId, student?._id),
    queryFn: () => fetchReport(programId, student._id),
    // Load only when the window is open
    enabled: Boolean(student),
  });

  return (
    <Modal open={Boolean(student)} title={student?.name ?? ''} onClose={onClose}>
      {student && renderContent()}
    </Modal>
  );

  function renderContent() {
    if (reportQuery.isPending) return <p className="muted">Loading report...</p>;
    if (reportQuery.isError) {
      return <p className="message message-error">{reportQuery.error.message}</p>;
    }

    const { average, mastery, skills } = reportQuery.data;

    return (
      <div className="stack">
        <p className="muted">
          {average === null
            ? 'No quiz taken yet'
            : `Average ${formatScore(average)}, mastery ${mastery}%`}
        </p>

        {skills.length === 0 ? (
          <p className="muted">This program has no skills yet.</p>
        ) : (
          <ul className={styles.skills}>
            {skills.map((skill) => (
              <SkillRow key={skill._id} skill={skill} />
            ))}
          </ul>
        )}
      </div>
    );
  }
}

// A skill that was not tested shows "Not tested" and an empty bar, never 0%
function SkillRow({ skill }) {
  const { label, color } = SKILL_STATUS[skill.status] ?? SKILL_STATUS['not-tested'];
  const notTested = skill.score === null;

  return (
    <li className={styles.skill}>
      <div className="row-between">
        <span>{skill.name}</span>
        <span className={styles.score} style={{ color }} title={label}>
          {formatScore(skill.score)}
        </span>
      </div>
      <ProgressBar
        value={notTested ? 0 : skill.score}
        color={color}
        label={`${skill.name}: ${notTested ? label : `${skill.score}%, ${label}`}`}
      />
    </li>
  );
}
