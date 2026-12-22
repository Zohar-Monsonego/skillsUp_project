// Owner: Dev C (ג)

import styles from './MaterialsModal.module.css';
import Modal from '../../components/Modal';
import { useNavigate } from 'react-router';
import Button from '../../components/Button';
import { PATHS } from '../../constants';
import { FileText, ArrowRight } from 'lucide-react';

// Study text and PDF of one topic.
export default function MaterialsModal({ topic, programId, onClose }) {
  const navigate = useNavigate();
  if (!topic) {
    return null;
  }
  return (
    <section className={styles.root}>
      <Modal open={true} title={`${topic.name}: study materials`} onClose={onClose}>
        <div className="stack">
          {!topic.text && !topic.pdfName && <p className="muted">No study materials yet</p>}
          {topic.text && <p>{topic.text}</p>}
          {topic.pdfName && (
            <a href={topic.pdfName} target="_blank" rel="noreferrer" className={styles.pdf}>
              <FileText size={20} />
              <span>{topic.name} summary.pdf</span>
              <span className={`hint ${styles.pdfLabel}`}>PDF</span>
            </a>
          )}

          <div className={styles.start}>
            <Button onClick={() => navigate(PATHS.topicQuiz(programId, topic._id))}>
              Practice this topic <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
