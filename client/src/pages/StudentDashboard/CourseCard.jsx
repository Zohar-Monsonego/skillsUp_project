// Owner: Dev C (ג)

import styles from './CourseCard.module.css';
import Card from '../../components/Card.jsx';
import ProgressBar from '../../components/ProgressBar.jsx';
import { formatScore, SKILL_STATUS, PATHS } from '../../constants.js';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import { useNavigate } from 'react-router';
import Button from '../../components/Button.jsx';

export default function CourseCard({ program }) {
  const navigate = useNavigate();
  const percent = program.totalSkills
    ? Math.round((program.achievedSkills / program.totalSkills) * 100)
    : 0;

  return (
    <Card className={styles.root}>
      <div className={`stack ${styles.content}`}>
        <div>
          <h3>{program.name}</h3>
          <p className="hint">{`${program.topics.length} topics, ${program.totalSkills} skills`}</p>
        </div>

        <div className={styles.skills_mastered_div}>
          <div className="row-between">
            <span className="hint">Skills mastered</span>
            <sapn
              className={styles.skills_mastered}
            >{`${program.achievedSkills} of ${program.totalSkills}`}</sapn>
          </div>

          <ProgressBar value={percent} label={'skills mastered'} />
        </div>

        {program.topics.map((topic) => (
          <div key={topic._id} className={styles.topic}>
            <Layers size={24} color={SKILL_STATUS[topic.status].color} aria-hidden="true" />
            <div className={styles.topicInfo}>
              <div className={styles.topicRow}>
                <span className={styles.topicName}>{topic.name}</span>
                <span
                  className={styles.score}
                  style={{ color: SKILL_STATUS[topic.status].color, whiteSpace: 'nowrap' }}
                >
                  {formatScore(topic.score)}
                </span>
              </div>

              <ProgressBar
                value={topic.score ?? 0}
                label={topic.name}
                color={SKILL_STATUS[topic.status].color}
                height={6}
              />
            </div>

            <Button variant="icon" aria-label={`Study materials: ${topic.name}`}>
              <BookOpen size={20} />
            </Button>
            <Button
              variant="iconPrimary"
              aria-label={`Practice ${topic.name}`}
              onClick={() => navigate(PATHS.topicQuiz(program._id, topic._id))}
            >
              <ArrowRight size={20} />
            </Button>
          </div>
        ))}

        <div className={styles.start}>
          <Button onClick={() => navigate(PATHS.quiz(program._id))}>
            Start practice
            <ArrowRight size={20} />
          </Button>
        </div>
      </div>
    </Card>
  );
}
