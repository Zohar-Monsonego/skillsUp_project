// Owner: Dev A (א)

import Card from '../../components/Card.jsx';
import ProgramSelect from './ProgramSelect.jsx';
import OverviewCards from './OverviewCards.jsx';
import TopicChart from './TopicChart.jsx';
import useAnalytics from './useAnalytics.js';
import styles from './Overview.module.css';

// Students, class average, completed, and a chart by topic with the weakest topic.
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

    const { studentsCount, average, completedCount, topics } = analyticsQuery.data;
    // No topic has answers yet: a new program, or nobody practiced
    const hasResults = topics.some((topic) => topic.score !== null);

    return (
      <>
        <OverviewCards
          studentsCount={studentsCount}
          average={average}
          completedCount={completedCount}
        />
        {hasResults ? (
          <TopicChart topics={topics} />
        ) : (
          <Card>
            <div className="stack">
              <h3>No results yet</h3>
              <p className="muted">
                {studentsCount === 0
                  ? 'Share the join code with your students. Their scores by topic will show here.'
                  : 'When students finish a quiz, their scores by topic will show here.'}
              </p>
            </div>
          </Card>
        )}
      </>
    );
  }
}
