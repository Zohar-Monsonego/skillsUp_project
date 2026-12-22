// Owner: Dev A (א)

import { useState } from 'react';
import { Users } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import ProgressBar from '../../components/ProgressBar.jsx';
import { DEFAULT_TARGET_SCORE, SKILL_STATUS, formatScore } from '../../constants.js';
import ProgramSelect from './ProgramSelect.jsx';
import useAnalytics from './useAnalytics.js';
import StudentReport from './StudentReport.jsx';
import CopyButton from './CopyButton.jsx';
import styles from './Students.module.css';

// The color of the mastery bar uses the same limits as a skill's status on the server
// (services/progress.js): from the program's target up, from 60 up, below 60. For display only.
const PRACTICE_MIN = 60;
function masteryColor(mastery, targetScore) {
  if (mastery >= targetScore) return SKILL_STATUS.achieved.color;
  if (mastery >= PRACTICE_MIN) return SKILL_STATUS.practice.color;
  return SKILL_STATUS.reinforcement.color;
}

// Table: name, average, mastery, weakest skill and a Report button
export default function Students({ programs, selectedProgram, onSelectProgram }) {
  const analyticsQuery = useAnalytics(selectedProgram._id);
  // The student whose report is open, or null
  const [reportStudent, setReportStudent] = useState(null);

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
      <StudentReport
        programId={selectedProgram._id}
        student={reportStudent}
        onClose={() => setReportStudent(null)}
      />
    </section>
  );

  function renderContent() {
    if (analyticsQuery.isPending) return <p className="muted">Loading students...</p>;
    if (analyticsQuery.isError) {
      return <p className="message message-error">{analyticsQuery.error.message}</p>;
    }

    const { students, studentsCount, targetScore = DEFAULT_TARGET_SCORE } = analyticsQuery.data;
    // Nobody joined yet: what the teacher needs is the join code to send
    if (students.length === 0) {
      return (
        <Card>
          <div className={styles.empty}>
            <Users size={20} className={styles.emptyIcon} aria-hidden="true" />
            <h3>No students yet</h3>
            <p className="muted">
              Share this join code with your students. They will show up here after they join.
            </p>
            <div className={styles.emptyCode}>
              <span className="join-code">{selectedProgram.joinCode}</span>
              <CopyButton text={selectedProgram.joinCode} label="Copy code" />
            </div>
          </div>
        </Card>
      );
    }

    return (
      <Card>
        <div className="table-scroll">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Average</th>
                <th scope="col">Mastery</th>
                <th scope="col">Weakest skill</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <StudentRow
                  key={student._id}
                  student={student}
                  targetScore={targetScore}
                  onReport={() => setReportStudent(student)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <p className={`hint ${styles.footer}`}>
          Showing {students.length} of {studentsCount} students
        </p>
      </Card>
    );
  }
}

function StudentRow({ student, targetScore, onReport }) {
  // No answers yet: the student did not take a quiz, so mastery means nothing yet
  const notTested = student.average === null;

  return (
    <tr>
      <th scope="row" className={styles.name}>
        {student.name}
      </th>
      <td>{formatScore(student.average)}</td>
      <td>
        {notTested ? (
          <span className="muted">{SKILL_STATUS['not-tested'].label}</span>
        ) : (
          <div className={styles.mastery}>
            <div className={styles.bar}>
              <ProgressBar
                value={student.mastery}
                color={masteryColor(student.mastery, targetScore)}
                label={`${student.name} mastery`}
              />
            </div>
            <span>{student.mastery}%</span>
          </div>
        )}
      </td>
      <td>
        {notTested && <span className="muted">{SKILL_STATUS['not-tested'].label}</span>}
        {!notTested && !student.weakestSkill && (
          <span className={styles.achieved}>All achieved</span>
        )}
        {student.weakestSkill && <span className={styles.weakest}>{student.weakestSkill.name}</span>}
      </td>
      <td>
        <Button variant="secondary" aria-label={`Report for ${student.name}`} onClick={onReport}>
          Report
        </Button>
      </td>
    </tr>
  );
}
