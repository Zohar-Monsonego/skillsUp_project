
import styles from './StepDetails.module.css';

export default function StepDetails({ details, onDetailsChange }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onDetailsChange({ ...details, [name]: value });
  };

  return (
    <div className="stack">
      <div className="field">
        <label htmlFor="name">Program name</label>
        <input id="name" name="name" value={details.name} onChange={handleChange} />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={details.description}
          onChange={handleChange}
        />
      </div>

      <div className={styles.columns}>
        <div className="field">
          <label htmlFor="targetScore">Target score (%)</label>
          <input
            id="targetScore"
            name="targetScore"
            type="number"
            min="0"
            max="100"
            value={details.targetScore}
            onChange={handleChange}
          />
          <span className="hint">A skill counts as mastered from this score.</span>
        </div>


      </div>
    </div>
  );
}