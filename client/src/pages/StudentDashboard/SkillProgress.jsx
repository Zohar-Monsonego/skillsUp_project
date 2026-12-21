// Owner: Dev C (ג)
// Bottom of the student home: every skill of one course, with a bar and a status.

import { useState } from 'react';
import Card from '../../components/Card.jsx';
import ProgressBar from '../../components/ProgressBar.jsx';
import { SKILL_STATUS } from '../../constants.js';
import styles from './SkillProgress.module.css';

export default function SkillProgress({ programs }) {
  // Hooks come first, before any early return
  const [selectedId, setSelectedId] = useState(programs[0]?._id);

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

        <div className={styles.topics}>
          {selected.topics.map((topic) => (
            <div key={topic._id} className={styles.topic}>
              <h3 className={styles.topicName}>{topic.name}</h3>

              {topic.skills.map((skill) => {
                const status = SKILL_STATUS[skill.status];

                return (
                  <div key={skill._id} className={styles.skill}>
                    <div className="row-between">
                      <span>{skill.name}</span>
                      <span className={styles.skillScore} style={{ color: status.color }}>
                        {skill.score === null ? status.label : `${skill.score}% • ${status.label}`}
                      </span>
                    </div>

                    <ProgressBar
                      value={skill.score ?? 0}
                      label={skill.name}
                      color={status.color}
                      height={6}
                    />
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
