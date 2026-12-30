// Owner: Dev C (ג)
// Bottom of the student home: every skill of one course, with a bar and a score.
// The status is shown by color (with a legend on top), so every row is one line high
// and the rows of the three columns stay level.

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import Tooltip from '../../components/Tooltip.jsx';
import ProgressBar from '../../components/ProgressBar.jsx';
import { SKILL_STATUS, PATHS, formatScore } from '../../constants.js';
import styles from './SkillProgress.module.css';

// The order of the legend, from best to not tested yet
const LEGEND = ['achieved', 'practice', 'reinforcement', 'not-tested'];

export default function SkillProgress({ programs }) {
  // Hooks come first, before any early return
  const [selectedId, setSelectedId] = useState(programs[0]?._id);
  const navigate = useNavigate();

  if (programs.length === 0) return null;

  // Find by id, so the scores stay fresh after the data is fetched again
  const selected = programs.find((p) => p._id === selectedId) ?? programs[0];

  return (
    <Card>
      <div className="stack">
        <div className="row-between">
          <h2>My progress by skill</h2>

          <div className={styles.tabs}>
            {programs.map((program) => (
              <button
                key={program._id}
                type="button"
                className={`${styles.tab} ${program._id === selected._id ? styles.active : ''}`}
                onClick={() => setSelectedId(program._id)}
              >
                {program.name}
              </button>
            ))}
          </div>
        </div>

        {/* What each color means, said once instead of next to every skill */}
        <ul className={styles.legend}>
          {LEGEND.map((key) => (
            <li key={key}>
              <span className={styles.dot} style={{ background: SKILL_STATUS[key].color }} />
              {SKILL_STATUS[key].label}
            </li>
          ))}
        </ul>

        <div className={styles.topics}>
          {selected.topics.map((topic) => (
            <div key={topic._id} className={styles.topic}>
              <h3 className={styles.topicName} title={topic.name}>
                {topic.name}
              </h3>

              {topic.skills.map((skill) => {
                const status = SKILL_STATUS[skill.status];

                return (
                  <div key={skill._id} className={styles.skill}>
                    <div className={styles.skillInfo}>
                      <div className={styles.skillRow}>
                        <span className={styles.skillName} title={skill.name}>
                          {skill.name}
                        </span>
                        <span className={styles.skillScore} style={{ color: status.color }}>
                          {formatScore(skill.score)}
                          {/* The color says the status; screen readers hear it in words */}
                          {skill.score !== null && (
                            <span className={styles.srOnly}> {status.label}</span>
                          )}
                        </span>
                      </div>

                      <ProgressBar
                        value={skill.score ?? 0}
                        label={skill.name}
                        color={status.color}
                        height={6}
                      />
                    </div>

                    {/* Focused practice on this skill, whatever its status */}
                    <Tooltip text="Practice this skill">
                      <Button
                        variant="iconPrimary"
                        aria-label={`Focused practice: ${skill.name}`}
                        onClick={() => navigate(PATHS.focusedQuiz(selected._id, skill._id))}
                      >
                        <ArrowRight size={20} />
                      </Button>
                    </Tooltip>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
