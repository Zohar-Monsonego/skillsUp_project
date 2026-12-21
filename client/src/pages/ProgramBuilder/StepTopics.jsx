// Owner: Dev B (ב)

import { useRef, useState } from 'react';
import { Layers, Plus, Trash2, X } from 'lucide-react';
import Button from '../../components/Button.jsx';
import styles from './StepTopics.module.css';

// New items have no _id yet, so they get a temporary key for React
const newKey = () => crypto.randomUUID();

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const skillId = (skill) => skill._id ?? skill.key;

// The skills of one topic as chips.
// Add skill and clicking a chip both open an input inside a chip, and only one chip is edited at a time.
function SkillChips({ skills, onChange }) {
  // null: nothing is edited. { id: null }: a new chip. { id: <skill id> }: an existing chip.
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const cancelled = useRef(false); // Escape was pressed, so the blur that follows must not save

  const open = (id, text) => {
    cancelled.current = false;
    setEditing({ id });
    setDraft(text);
    setError('');
  };

  const close = () => {
    setEditing(null);
    setDraft('');
    setError('');
  };

  // Saves the draft. Returns 'saved', 'empty' (nothing to save) or 'duplicate' (the name exists in this topic).
  const commit = () => {
    const name = draft.trim();
    if (!name) return 'empty';
    if (skills.some((skill) => skillId(skill) !== editing.id && sameName(skill.name, name))) {
      setError('already exists');
      return 'duplicate';
    }
    if (editing.id === null) {
      onChange([...skills, { key: newKey(), name }]);
    } else {
      onChange(skills.map((skill) => (skillId(skill) === editing.id ? { ...skill, name } : skill)));
    }
    return 'saved';
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      cancelled.current = true;
      close();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const result = commit();
      if (result === 'saved' && editing.id === null) {
        setDraft(''); // a new chip stays open, to type the next skill
        setError('');
      } else if (result !== 'duplicate' && !(result === 'empty' && editing.id === null)) {
        close();
      }
    }
  };

  const handleBlur = () => {
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    if (commit() !== 'duplicate') close();
  };

  // Opens another chip. The one that is open is saved first, as if the user had pressed Enter.
  const switchTo = (id, text) => {
    if (editing && commit() === 'duplicate') return;
    open(id, text);
  };

  const removeSkill = (id) => {
    onChange(skills.filter((skill) => skillId(skill) !== id));
    if (editing?.id === id) close();
  };

  // A mouse press must not take the focus from the open chip, or its blur would move the buttons
  const keepFocus = (event) => event.preventDefault();

  const editor = (
    <span className={`${styles.chip} ${error ? styles.chipError : styles.chipEditing}`}>
      <input
        autoFocus
        className={styles.chipInput}
        aria-label="Skill name"
        aria-invalid={Boolean(error)}
        style={{ width: `${Math.max(draft.length, 6) + 1}ch` }}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setError('');
        }}
        onFocus={(event) => event.target.select()}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      />
    </span>
  );

  return (
    <>
      <div className="row">
        {skills.map((skill) => {
          const id = skillId(skill);
          if (editing?.id === id) return <span key={id}>{editor}</span>;
          return (
            <span key={id} className={styles.chip}>
              <button
                type="button"
                className={styles.chipText}
                onMouseDown={keepFocus}
                onClick={() => switchTo(id, skill.name)}
              >
                {skill.name}
              </button>
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Delete skill ${skill.name}`}
                onMouseDown={keepFocus}
                onClick={() => removeSkill(id)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </span>
          );
        })}

        {editing?.id === null && editor}

        <Button variant="secondary" onMouseDown={keepFocus} onClick={() => switchTo(null, '')}>
          <Plus size={20} aria-hidden="true" />
          Add skill
        </Button>
      </div>
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}

function TopicCard({ topic, onChange, onRemove }) {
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

      <SkillChips skills={topic.skills} onChange={(skills) => onChange({ ...topic, skills })} />
    </div>
  );
}

export default function StepTopics({ details, onDetailsChange }) {
  const setTopics = (topics) => onDetailsChange({ ...details, topics });

  const addTopic = () => setTopics([...details.topics, { key: newKey(), name: '', skills: [] }]);

  const updateTopic = (topicIndex, updated) =>
    setTopics(details.topics.map((topic, i) => (i === topicIndex ? updated : topic)));

  const removeTopic = (topicIndex) => setTopics(details.topics.filter((_, i) => i !== topicIndex));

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