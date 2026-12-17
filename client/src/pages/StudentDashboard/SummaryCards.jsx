// Owner: Dev C (ג)

import styles from "./SummaryCards.module.css";
import ProgressRing from "../../components/ProgressRing.jsx";
import Card from "../../components/Card.jsx";

// TODO: Overall mastery, average score, number of tests and the recommended practice.
export default function SummaryCards() {
  return (
    <section className={styles.root}>
      <Card>
        <ProgressRing value={45} size={144} />
      </Card>
    </section>
  );
}
