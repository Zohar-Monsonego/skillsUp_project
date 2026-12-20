// Owner: Dev B (ב)

import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, ExternalLink, FileText, Upload } from 'lucide-react';
import { importQuestions, uploadPdf } from '../../api/programs.api.js';
import styles from './StepContent.module.css';

const CHECKS = [
  'The file is valid JSON',
  'Each question belongs to an existing skill',
  'Each question has exactly four answers',
  'Correct answer index is 0 to 3',
];

// A dashed box that opens the file picker: the file name on top, what to choose under it
function FileDrop({ id, icon: Icon, accept, title, hint, pending, onFile }) {
  const input = useRef(null);

  const handleChange = (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // so that the same file can be chosen again
    if (file) onFile(file);
  };

  return (
    <>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className={styles.hiddenInput}
        onChange={handleChange}
      />
      <button
        type="button"
        className={styles.drop}
        disabled={pending}
        onClick={() => input.current.click()}
      >
        <Icon size={20} aria-hidden="true" />
        <span className={styles.dropText}>
          <strong>{pending ? 'Uploading...' : title}</strong>
          <span className="muted">{hint}</span>
        </span>
      </button>
    </>
  );
}

export default function StepContent({ details, onDetailsChange }) {
  const [topicIndex, setTopicIndex] = useState(0);
  const [fileName, setFileName] = useState({}); // the last questions file of each topic
  const topic = details.topics[topicIndex];

  const updateTopic = (changes) =>
    onDetailsChange({
      ...details,
      topics: details.topics.map((item, i) => (i === topicIndex ? { ...item, ...changes } : item)),
    });

  const questions = useMutation({
    mutationFn: (file) => importQuestions(details._id, topic._id, file),
    onSuccess: ({ imported }, file) => {
      setFileName({ ...fileName, [topic._id]: file.name });
      updateTopic({ questionsCount: (topic.questionsCount ?? 0) + imported });
    },
  });

  const pdf = useMutation({
    mutationFn: (file) => uploadPdf(details._id, topic._id, file),
    onSuccess: ({ pdfUrl, pdfName }) => updateTopic({ pdfUrl, pdfName }),
  });

  if (!topic) {
    return <p className="muted">Add a topic in the previous step first.</p>;
  }

  const changeTopic = (index) => {
    setTopicIndex(index);
    questions.reset();
    pdf.reset();
  };

  return (
    <div className="stack">
      <div className="row" role="tablist">
        {details.topics.map((item, index) => (
          <button
            key={item._id}
            type="button"
            role="tab"
            aria-selected={index === topicIndex}
            className={index === topicIndex ? styles.tabActive : styles.tab}
            onClick={() => changeTopic(index)}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className={styles.columns}>
        <div className="stack">
          <div className="field">
            <label htmlFor="study-text">Study text</label>
            <textarea
              id="study-text"
              className={styles.studyText}
              value={topic.text ?? ''}
              onChange={(event) => updateTopic({ text: event.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="study-file">Study file</label>
            <FileDrop
              id="study-file"
              icon={FileText}
              accept=".pdf,application/pdf"
              title={topic.pdfName || 'No file yet'}
              hint="Choose a PDF file"
              pending={pdf.isPending}
              onFile={pdf.mutate}
            />
            {topic.pdfUrl && (
              <a href={topic.pdfUrl} target="_blank" rel="noreferrer" className={styles.openLink}>
                <ExternalLink size={16} aria-hidden="true" />
                Open the file
              </a>
            )}
            {pdf.isError && (
              <p className="message message-error" role="alert">
                {pdf.error.message}
              </p>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="field">
            <label htmlFor="questions-file">Import questions</label>
            <FileDrop
              id="questions-file"
              icon={Upload}
              accept=".json,application/json"
              title={
                fileName[topic._id] ||
                (topic.questionsCount
                  ? `${topic.questionsCount} questions imported`
                  : 'No file yet')
              }
              hint="Choose a JSON questions file"
              pending={questions.isPending}
              onFile={questions.mutate}
            />
          </div>

          {questions.isSuccess && (
            <p className="message message-success" role="status">
              {questions.data.imported} valid questions detected
            </p>
          )}
          {questions.isError && (
            <p className="message message-error" role="alert">
              {questions.error.message}
            </p>
          )}

          <div className={styles.checks}>
            <strong>Every file is checked before import</strong>
            <ul>
              {CHECKS.map((text) => (
                <li key={text}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}