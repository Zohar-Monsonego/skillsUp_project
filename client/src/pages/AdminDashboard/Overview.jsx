// Owner: Dev A (א)

import Card from '../../components/Card.jsx';
import { formatScore } from '../../constants.js';
import ProgramSelect from './ProgramSelect.jsx';
import useAnalytics from './useAnalytics.js';
import styles from './Overview.module.css';

// TODO: Students, class average, completed, and a chart by topic (Recharts).
// For now only the three numbers, to show that the selected program's data arrives.
export default function Overview({ programs, selectedProgram, onSelectProgram }) {
  const analyticsQuery = useAnalytics(selectedProgram._id);

  return (
    <section className={`stack ${styles.root}`}>
      <div className="row-between">
        <h1>Overview</h1>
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
    if (analyticsQuery.isPending) return <p className="muted">Loading class data...</p>;
    if (analyticsQuery.isError) {
      return <p className="message message-error">{analyticsQuery.error.message}</p>;
    }

    const { studentsCount, average, completedCount } = analyticsQuery.data;
    return (
      <div className="grid">
        <Card>
          <p className="muted">Students</p>
          <p className="big-number">{studentsCount}</p>
        </Card>
        <Card>
          <p className="muted">Class average</p>
          <p className="big-number">{formatScore(average)}</p>
        </Card>
        <Card>
          <p className="muted">Completed</p>
          <p className="big-number">{completedCount}</p>
        </Card>
      </div>
    );
  }
}
