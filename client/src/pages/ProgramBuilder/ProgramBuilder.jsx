// Owner: Dev B (ב)

import StepDetails from './StepDetails.jsx';
import StepTopics from './StepTopics.jsx';
import StepContent from './StepContent.jsx';
import ProgramSummary from './ProgramSummary.jsx';
import styles from './ProgramBuilder.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function ProgramBuilder() {
  return (
    <main className={`page ${styles.root}`}>
      <h1>Program builder</h1>
      <StepDetails />
      <StepTopics />
      <StepContent />
      <ProgramSummary />
    </main>
  );
}
