// Owner: Dev D

import styles from './Results.module.css';
import MistakeReview from './MistakeReview.jsx';
export default function Results({
  result,
  programId,
  onBack,
  onPracticeAgain
}) {

  const {
    score,
    totalQuestions,
    correctCount,
    skills,
    mistakes
  } = result;

  const incorrectCount =
    totalQuestions - correctCount;

  return (
    <section className={styles.root}>

      {/* Header */}
      <header className={styles.header}>
        <p className={styles.subtitle}>
          QUIZ COMPLETED
        </p>

        <h1>Your Results</h1>
      </header>

      {/* Score on the left, numbers and skills on the right (one column on small screens) */}
      <div className={styles.summary}>

      {/* Overall score */}
      <div className={styles.scoreSection}>

        <div
          className={styles.scoreRing}
          style={{
            background: `conic-gradient(
              #a78bfa ${score}%,
              #292438 0
            )`
          }}
        >
          <div className={styles.scoreInner}>
            <span className={styles.scoreValue}>
              {score}%
            </span>

            <span>Your Score</span>
          </div>
        </div>

        <h2>
          {score >= 80
            ? 'Excellent work!'
            : 'Keep practicing!'}
        </h2>

        <p>
          {correctCount} out of {totalQuestions}
          {' '}correct answers
        </p>

      </div>

      <div className={styles.details}>

      {/* Statistics */}
      <div className={styles.stats}>

        <div className={styles.statCard}>
          <strong>{totalQuestions}</strong>
          <span>Questions</span>
        </div>

        <div className={styles.statCard}>
          <strong className={styles.correct}>
            {correctCount}
          </strong>
          <span>Correct</span>
        </div>

        <div className={styles.statCard}>
          <strong className={styles.incorrect}>
            {incorrectCount}
          </strong>
          <span>Incorrect</span>
        </div>

      </div>

      {/* Skill performance */}
      <section className={styles.skillsSection}>

        <h2>Skill Performance</h2>

        {skills.map((skill) => (

          <div
            key={skill.skillId}
            className={styles.skill}
          >

            <div className={styles.skillHeader}>

              <span>
                {skill.skillName || 'Unknown skill'}
              </span>

              <span>
                {skill.correct}/{skill.total}
                {' · '}
                {skill.score}%
              </span>

            </div>

            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${skill.score}%`,
                  backgroundColor:
                    skill.score >= 80
                      ? '#4ade80'
                      : '#a78bfa'
                }}
              />
            </div>

          </div>

        ))}

      </section>

      </div>
      </div>

      {/* Mistakes summary */}
     <MistakeReview mistakes={mistakes} programId={programId} />

      {/* Navigation */}
      <div className={styles.actions}>

        <button
          className={styles.secondaryButton}
          onClick={onBack}
        >
          Back to Dashboard
        </button>

        <button
          className={styles.primaryButton}
          onClick={onPracticeAgain}
        >
          Practice Again
        </button>

      </div>

    </section>
  );
}