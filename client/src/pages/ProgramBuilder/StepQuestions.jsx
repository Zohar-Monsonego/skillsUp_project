// Owner: Dev B (ב)

import { useCallback, useState } from 'react';
import QuestionEditor from './QuestionEditor.jsx';
import contentStyles from './StepContent.module.css';

// Step 4: the questions of each topic, typed in the page or imported from a JSON file.
// onDirtyChange(bool): the open topic has question changes that are not saved yet,
// so ProgramBuilder can ask before Back or Publish.
export default function StepQuestions({ details, onDetailsChange, onDirtyChange }) {
  const [topicIndex, setTopicIndex] = useState(0);
  const [dirty, setDirty] = useState(false);
  const topic = details.topics[topicIndex];

  const reportDirty = useCallback(
    (value) => {
      setDirty(value);
      onDirtyChange(value);
    },
    [onDirtyChange],
  );

  // The question count of the open topic, for the summary card and the program list
  const setCount = (count) =>
    onDetailsChange({
      ...details,
      topics: details.topics.map((item, i) =>
        i === topicIndex ? { ...item, questionsCount: count } : item,
      ),
    });

  if (!topic) {
    return <p className="muted">Add a topic in the previous steps first.</p>;
  }

  const changeTopic = (index) => {
    if (index === topicIndex) return;
    if (dirty && !window.confirm('Your changes to these questions are not saved. Discard them?')) {
      return;
    }
    setTopicIndex(index);
  };

  return (
    <div className="stack">
      <div className="row" role="tablist" aria-label="Topics">
        {details.topics.map((item, index) => (
          <button
            key={item._id}
            type="button"
            role="tab"
            aria-selected={index === topicIndex}
            className={index === topicIndex ? contentStyles.tabActive : contentStyles.tab}
            onClick={() => changeTopic(index)}
          >
            {item.name} ({item.questionsCount ?? 0})
          </button>
        ))}
      </div>

      {/* A new editor for each topic: it loads that topic's questions */}
      <QuestionEditor
        key={topic._id}
        programId={details._id}
        topic={topic}
        onCountChange={setCount}
        onDirtyChange={reportDirty}
      />
    </div>
  );
}
