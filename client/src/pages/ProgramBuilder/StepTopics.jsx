// Owner: Dev B (ב)

import { useState } from 'react';
import { Layers, Plus, Trash2, X } from 'lucide-react';
import Button from '../../components/Button.jsx';
import styles from './StepTopics.module.css';

// New items have no _id yet, so they get a temporary key for React
const newKey = () => crypto.randomUUID();

function TopicCard({ topic, onChange, onRemove }) {
  const [newSkill, setNewSkill] = useState('');

  const addSkill = (event) => {
    event.preventDefault();
    const name = newSkill.trim();
    if (!name) return;
    onChange({ ...topic, skills: [...topic.skills, { key: newKey(), name }] });
    setNewSkill('');
  };

  const renameSkill = (skillIndex, name) => {
    const skills = topic.skills.map((skill, i) => (i === skillIndex ? { ...skill, name } : skill));
    onChange({ ...topic, skills });
  };

  const removeSkill = (skillIndex) => {
    onChange({ ...topic, skills: topic.skills.filter((_, i) => i !== skillIndex) });
  };

  return (
    <div className={styles.topic}>
      <div className={styles.header}>
        <Layers size={20} className={styles.topicIcon} aria-hidden="true" />
        <input
          className={styles.topicName}
          aria-label="Topic name"
          placeholder="Topic name"
          value={topic.name}
          onChange={(event) => onChange({ ...topic, name: event.target.value })}
        />
        <Button variant="danger" onClick={onRemove} aria-label={`Delete topic ${topic.name}`}>
          <Trash2 size={20} aria-hidden="true" />
        </Button>
      </div>

      <div className="row">
        {topic.skills.map((skill, skillIndex) => (
          <span key={skill._id ?? skill.key ?? skillIndex} className={styles.chip}>
            <input
              className={styles.chipName}
              aria-label="Skill name"
              size={Math.max(skill.name.length, 3)}
              value={skill.name}
              onChange={(event) => renameSkill(skillIndex, event.target.value)}
            />
            <button
              type="button"
              className={styles.chipRemove}
              onClick={() => removeSkill(skillIndex)}
              aria-label={`Delete skill ${skill.name}`}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </span>
        ))}

        <form className="row" onSubmit={addSkill}>
          <input
            className={styles.newSkill}
            aria-label="New skill"
            placeholder="New skill"
            value={newSkill}
            onChange={(event) => setNewSkill(event.target.value)}
          />
          <Button variant="secondary" type="submit">
            <Plus size={20} aria-hidden="true" />
            Add skill
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function StepTopics({ details, onDetailsChange }) {
  const setTopics = (topics) => onDetailsChange({ ...details, topics });

  const addTopic = () => setTopics([...details.topics, { key: newKey(), name: '', skills: [] }]);

  const updateTopic = (topicIndex, updated) =>
    setTopics(details.topics.map((topic, i) => (i === topicIndex ? updated : topic)));

  const removeTopic = (topicIndex) =>
    setTopics(details.topics.filter((_, i) => i !== topicIndex));

  return (
    <div className="stack">
      {details.topics.map((topic, topicIndex) => (
        <TopicCard
          key={topic._id ?? topic.key ?? topicIndex}
          topic={topic}
          onChange={(updated) => updateTopic(topicIndex, updated)}
          onRemove={() => removeTopic(topicIndex)}
        />
      ))}

      <button type="button" className={styles.addTopic} onClick={addTopic}>
        <Plus size={20} aria-hidden="true" />
        Add topic
      </button>
    </div>
  );
}