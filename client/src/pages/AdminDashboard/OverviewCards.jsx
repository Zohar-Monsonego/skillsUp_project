// Owner: Dev A (א)

import { Users, Target, Trophy } from 'lucide-react';
import Card from '../../components/Card.jsx';
import { formatScore } from '../../constants.js';
import styles from './OverviewCards.module.css';

// The three numbers at the top of Overview
export default function OverviewCards({ studentsCount, average, completedCount }) {
  const cards = [
    { label: 'Students', value: studentsCount, icon: Users, color: styles.turquoise },
    { label: 'Class average', value: formatScore(average), icon: Target, color: styles.purple },
    { label: 'Completed', value: completedCount, icon: Trophy, color: styles.orange },
  ];

  return (
    <div className="grid">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <div className={styles.card}>
            <Icon size={20} className={color} aria-hidden="true" />
            <p className="big-number">{value}</p>
            <p className="muted">{label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
