// Owner: Dev C (ג)

import styles from './SummaryCards.module.css';
import ProgressRing from '../../components/ProgressRing.jsx';
import Card from '../../components/Card.jsx';
import { Target, ClipboardList, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import Button from '../../components/Button.jsx';
import { PATHS } from '../../constants.js';

// Overall mastery, average score, number of tests and the recommended practice.
export default function SummaryCards({ summary, recommended }) {
  const navigate = useNavigate();
  return (
    <section className={styles.root}>
      <div className={styles.row}>
        <Card>
          <div className={styles.control_card}>
            <ProgressRing value={summary.mastery ?? 0} size={120} />
            <div>
              <h3>Overall mastery</h3>
              <p className="hint">{`${summary.achievedSkills} of ${summary.totalSkills} skills reached your teacher's targets`}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className={styles.card_space}>
            <Target color="var(--color-purple)" />
            <div>
              <p className={styles.number}>{summary.average === null ? '-' : `${summary.average}%`}</p>
              <p className="hint">Average score</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className={styles.card_space}>
            <ClipboardList color="var(--color-turquoise)" />
            <div>
              <p className={styles.number}>{summary.quizzesCount}</p>
              <p className="hint">Tests completed</p>
            </div>
          </div>
        </Card>

        <Card highlight={true}>
          <div className={styles.recommended}>
            <p className="hint">Recommended training</p>

            {recommended ? (
              <>
                <h3>
                  Focus on {recommended.topicName}: {recommended.skill.name}
                </h3>
                <p className="muted">
                  You're at {recommended.score}%, the target is {recommended.targetScore}%
                </p>
                <Button
                  onClick={() =>
                    navigate(PATHS.focusedQuiz(recommended.programId, recommended.skill._id))
                  }
                >
                  Start focused practice <ArrowRight size={20} />
                </Button>
              </>
            ) : (
              <p className="muted">
                {summary.quizzesCount === 0
                  ? 'Take your first test to get a recommendation'
                  : 'All skills reached the target. Great work!'}
              </p>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}
