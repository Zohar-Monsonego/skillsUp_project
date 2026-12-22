// Owner: Dev C (ג)

import styles from './SummaryCards.module.css';
import ProgressRing from '../../components/ProgressRing.jsx';
import Card from '../../components/Card.jsx';
import { Target, ClipboardList } from 'lucide-react';

// TODO: Overall mastery, average score, number of tests and the recommended practice.
export default function SummaryCards({ summary }) {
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
              <p className={styles.number}>{summary.average === null ? '-' : summary.average}%</p>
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

        <Card></Card>
      </div>
    </section>
  );
}
