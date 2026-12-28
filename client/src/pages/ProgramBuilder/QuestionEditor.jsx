// Owner: Dev B (ב)
// Writing and editing the questions of one topic, or importing them from a JSON file.
// Used by StepQuestions. Saves with PUT /programs/:id/topics/:topicId/questions:
// only the new and changed questions are sent, with the ids of the deleted ones.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Code2, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  getTopicQuestions,
  importQuestions,
  saveTopicQuestions,
} from '../../api/programs.api.js';
import Button from '../../components/Button.jsx';
import {
  CODE_LANGUAGES,
  DEFAULT_CODE_LANGUAGE,
  OPTIONS_PER_QUESTION,
  QUERY_KEYS,
} from '../../constants.js';
import styles from './QuestionEditor.module.css';

const letter = (index) => String.fromCharCode(65 + index);
const noCode = () => Array(OPTIONS_PER_QUESTION).fill(false);

// A key for questions that have no _id yet
let lastKey = 0;
const newKey = () => `new-${++lastKey}`;

// ----- One question in the editor, and back to what the server reads -----

function fromServer(question) {
  return {
    key: question._id,
    _id: question._id,
    isCode: Boolean(question.code),
    skill: question.skill,
    question: question.question,
    code: question.code ?? '',
    language: question.language ?? DEFAULT_CODE_LANGUAGE,
    options: [...question.options],
    codeOptions: question.codeOptions ? [...question.codeOptions] : noCode(),
    correctAnswer: question.correctAnswer,
    autoFocus: false,
  };
}

function emptyQuestion(skill) {
  return {
    key: newKey(),
    isCode: false,
    skill,
    question: '',
    code: '',
    language: DEFAULT_CODE_LANGUAGE,
    options: Array(OPTIONS_PER_QUESTION).fill(''),
    codeOptions: noCode(),
    correctAnswer: 0,
    autoFocus: true,
  };
}

// The same shape as a question in a JSON file (server/services/questionImport.js)
function toServer(item) {
  return {
    _id: item._id,
    skill: item.skill,
    question: item.question,
    code: item.isCode ? item.code : '',
    language: item.isCode ? item.language : null,
    options: item.options,
    codeOptions: item.codeOptions.some(Boolean) ? item.codeOptions : null,
    correctAnswer: item.correctAnswer,
  };
}

const sameQuestion = (a, b) => JSON.stringify(toServer(a)) === JSON.stringify(toServer(b));

// A new question nobody typed in yet: not saved, and closing does not ask about it
const isBlank = (item) =>
  !item._id && !item.question.trim() && !item.code.trim() && item.options.every((o) => !o.trim());

// What is missing, in words, for the message on the card
function problemsOf(item) {
  const problems = [];
  if (!item.question.trim()) problems.push('the question text');
  if (item.isCode && !item.code.trim()) problems.push('the code');
  const empty = item.options.map((o, i) => (o.trim() ? null : letter(i))).filter(Boolean);
  if (empty.length) problems.push(`answer ${empty.join(', ')}`);
  if (!item.skill) problems.push('a skill');
  return problems;
}

// ----- The questions of one topic -----

// What every questions file is checked for (server/services/questionImport.js)
const FILE_CHECKS = [
  'The file is valid JSON: a list of questions',
  'Each question belongs to an existing skill of the topic',
  'Each question has exactly four answers, and correctAnswer is 0 to 3',
  'Optional: "code" (text or a list of lines), "language" and "codeOptions"',
];

const FILE_EXAMPLE = `[
  {
    "question": "What is printed?",
    "skill": "Conditions",
    "code": ["x = 5", "if x > 3:", "    print(\\"A\\")", "else:", "    print(\\"B\\")"],
    "language": "python",
    "options": ["A", "B", "A and then B", "Nothing"],
    "correctAnswer": 0
  }
]`;

// onCountChange(n): the topic now has n saved questions
// onDirtyChange(bool): there are changes that are not saved yet
export default function QuestionEditor({ programId, topic, onCountChange, onDirtyChange }) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.topicQuestions(programId, topic._id),
    queryFn: () => getTopicQuestions(programId, topic._id),
    gcTime: 0, // loaded again every time the topic is opened
    // Never in the background: the editor keeps its own copy while the teacher types
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
  const [dirty, setDirty] = useState(false);
  const [version, setVersion] = useState(0); // +1 after an import: the editor starts again
  const [imported, setImported] = useState(null); // how many came from the last file
  const fileInput = useRef(null);

  const reportDirty = useCallback(
    (value) => {
      setDirty(value);
      onDirtyChange(value);
    },
    [onDirtyChange],
  );

  const importFile = useMutation({
    mutationFn: (file) => importQuestions(programId, topic._id, file),
    onSuccess: async (result) => {
      const fresh = await refetch(); // the saved list, with the new ones at the end
      setVersion((value) => value + 1);
      setImported(result.imported);
      if (fresh.data) onCountChange(fresh.data.length);
    },
  });

  const chooseFile = () => {
    if (dirty && !window.confirm('Importing reloads the questions. Discard your unsaved changes?')) {
      return;
    }
    fileInput.current.click();
  };

  const handleFile = (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // so the same file can be chosen again
    setImported(null);
    if (file) importFile.mutate(file);
  };

  if (isPending) return <p className="muted">Loading the questions...</p>;
  if (error) {
    return (
      <p className="message message-error" role="alert">
        {error.message}
      </p>
    );
  }

  const importButton = (
    <>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleFile}
      />
      <Button variant="secondary" onClick={chooseFile} disabled={importFile.isPending}>
        <Upload size={18} aria-hidden="true" />
        {importFile.isPending ? 'Importing...' : 'Import JSON'}
      </Button>
    </>
  );

  return (
    <div className="stack">
      <details className={styles.help}>
        <summary>Import a JSON file instead of typing</summary>
        <p className="hint">
          The questions of the file are added to this topic and appear below, ready to edit.
          The AI assistant can write such a file for you. Every file is checked before import:
        </p>
        <ul>
          {FILE_CHECKS.map((text) => (
            <li key={text}>
              <CheckCircle2 size={18} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
        <pre className={styles.example}>{FILE_EXAMPLE}</pre>
      </details>

      <div aria-live="polite">
        {importFile.isError && (
          <p className="message message-error" role="alert">
            {importFile.error.message}
          </p>
        )}
        {imported !== null && (
          <p className="message message-success" role="status">
            {imported} {imported === 1 ? 'question' : 'questions'} imported
          </p>
        )}
      </div>

      {/* After an import the editor starts again from the new list */}
      <Editor
        key={version}
        programId={programId}
        topic={topic}
        saved={data}
        importButton={importButton}
        onCountChange={onCountChange}
        onDirtyChange={reportDirty}
        onEdit={() => setImported(null)}
      />
    </div>
  );
}

function Editor({ programId, topic, saved: savedAtStart, importButton, onCountChange, onDirtyChange, onEdit }) {
  const skills = topic.skills.map((skill) => skill.name);
  // saved: the questions as the server has them now; items: as the teacher is editing them
  const [saved, setSaved] = useState(savedAtStart);
  const [items, setItems] = useState(() =>
    savedAtStart.length ? savedAtStart.map(fromServer) : [emptyQuestion(skills[0] ?? '')],
  );
  const [deleted, setDeleted] = useState([]);
  const [showProblems, setShowProblems] = useState(false);

  const savedById = new Map(saved.map((question) => [question._id, fromServer(question)]));
  const toSend = items.filter((item) =>
    item._id ? !sameQuestion(item, savedById.get(item._id)) : !isBlank(item),
  );
  const incomplete = toSend.filter((item) => problemsOf(item).length > 0);
  const hasChanges = toSend.length > 0 || deleted.length > 0;

  useEffect(() => {
    onDirtyChange(hasChanges);
  }, [hasChanges, onDirtyChange]);
  // Leaving the topic or the step: nothing of this editor is pending any more
  useEffect(() => () => onDirtyChange(false), [onDirtyChange]);

  const save = useMutation({
    mutationFn: () =>
      saveTopicQuestions(programId, topic._id, {
        // number: so an error from the server names the question as the teacher sees it
        questions: toSend.map((item) => ({ ...toServer(item), number: items.indexOf(item) + 1 })),
        deleted,
      }),
    onSuccess: (questions) => {
      setSaved(questions);
      setItems(questions.length ? questions.map(fromServer) : [emptyQuestion(skills[0] ?? '')]);
      setDeleted([]);
      setShowProblems(false);
      onCountChange(questions.length);
    },
  });

  const changed = () => {
    save.reset();
    onEdit();
  };

  const update = (key, changes) => {
    changed();
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  };

  const remove = (item) => {
    changed();
    if (item._id) setDeleted((ids) => [...ids, item._id]);
    setItems((list) => {
      const rest = list.filter((other) => other.key !== item.key);
      return rest.length ? rest : [emptyQuestion(skills[0] ?? '')];
    });
  };

  const add = () => {
    changed();
    setItems((list) => [...list, emptyQuestion(list.at(-1)?.skill ?? skills[0] ?? '')]);
  };

  const handleSave = () => {
    if (incomplete.length) {
      setShowProblems(true);
      return;
    }
    save.mutate();
  };

  const count = items.filter((item) => item._id || !isBlank(item)).length;
  let status = 'Everything is saved';
  if (hasChanges) status = 'Unsaved changes';
  if (showProblems && incomplete.length) status = `${incomplete.length} incomplete`;

  const saveButton = (
    <Button onClick={handleSave} disabled={!hasChanges || save.isPending}>
      {save.isPending ? 'Saving...' : 'Save questions'}
    </Button>
  );

  return (
    <div className="stack">
      <div className={styles.toolbar}>
        <p className={styles.status}>
          <strong>
            {count} {count === 1 ? 'question' : 'questions'}
          </strong>{' '}
          · {status}
        </p>
        <div className={styles.toolbarActions}>
          {importButton}
          {saveButton}
        </div>
      </div>
      <p className="hint">
        A question starts as text: switch it to Code to add a code window. Put short code between
        backticks, like <code>`x &gt; 3`</code>.
      </p>

      {items.map((item, index) => (
        <QuestionCard
          key={item.key}
          item={item}
          number={index + 1}
          skills={skills}
          problems={showProblems && toSend.includes(item) ? problemsOf(item) : []}
          onChange={(changes) => update(item.key, changes)}
          onRemove={() => remove(item)}
        />
      ))}

      <Button variant="secondary" onClick={add}>
        <Plus size={18} aria-hidden="true" />
        Add question
      </Button>

      <div aria-live="polite">
        {save.isError && (
          <p className="message message-error" role="alert">
            {save.error.message}
          </p>
        )}
        {save.isSuccess && (
          <p className="message message-success" role="status">
            The questions are saved
          </p>
        )}
        {showProblems && incomplete.length > 0 && (
          <p className="message message-error" role="alert">
            Fill in what is missing in the marked questions, then save again.
          </p>
        )}
      </div>

      <div className={styles.actions}>{saveButton}</div>
    </div>
  );
}

// ----- One question card -----

function QuestionCard({ item, number, skills, problems, onChange, onRemove }) {
  const id = `q-${item.key}`;
  const hasCodeAnswers = item.codeOptions.some(Boolean);

  const setOption = (index, value) =>
    onChange({ options: item.options.map((o, i) => (i === index ? value : o)) });
  const toggleCodeOption = (index) =>
    onChange({ codeOptions: item.codeOptions.map((c, i) => (i === index ? !c : c)) });

  return (
    <section
      className={`${styles.card} ${problems.length ? styles.cardInvalid : ''}`}
      aria-labelledby={`${id}-title`}
    >
      <div className={styles.cardTop}>
        <h3 id={`${id}-title`} className={styles.number}>
          Question {number}
        </h3>

        <div className={styles.cardControls}>
          <span className={styles.controlLabel} id={`${id}-type`}>
            Type
          </span>
          <div className={styles.toggle} role="group" aria-labelledby={`${id}-type`}>
            <button
              type="button"
              aria-pressed={!item.isCode}
              className={item.isCode ? '' : styles.toggleOn}
              onClick={() => onChange({ isCode: false })}
            >
              Text
            </button>
            <button
              type="button"
              aria-pressed={item.isCode}
              className={item.isCode ? styles.toggleOn : ''}
              onClick={() => onChange({ isCode: true })}
            >
              <Code2 size={16} aria-hidden="true" />
              Code
            </button>
          </div>

          <label className={styles.controlLabel} htmlFor={`${id}-skill`}>
            Skill
          </label>
          <select
            id={`${id}-skill`}
            className={styles.skill}
            value={item.skill}
            onChange={(event) => onChange({ skill: event.target.value })}
          >
            {!skills.includes(item.skill) && <option value={item.skill}>Choose a skill</option>}
            {skills.map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          <Button variant="icon" aria-label={`Delete question ${number}`} onClick={onRemove}>
            <Trash2 size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${id}-text`}>Question text</label>
        <textarea
          id={`${id}-text`}
          rows={2}
          value={item.question}
          placeholder="Type the question..."
          aria-invalid={problems.includes('the question text')}
          autoFocus={item.autoFocus}
          onChange={(event) => onChange({ question: event.target.value })}
        />
      </div>

      {item.isCode && (
        <div className={styles.codeBlock}>
          <div className={styles.codeHead}>
            <label htmlFor={`${id}-code`}>Code</label>
            <select
              aria-label="Code language"
              className={styles.language}
              value={item.language}
              onChange={(event) => onChange({ language: event.target.value })}
            >
              {Object.entries(CODE_LANGUAGES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Button
              variant="icon"
              aria-label="Remove the code window"
              title="Remove the code window"
              onClick={() => onChange({ isCode: false })}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </div>
          <textarea
            id={`${id}-code`}
            className={styles.codeInput}
            rows={Math.max(4, item.code.split('\n').length + 1)}
            spellCheck={false}
            value={item.code}
            placeholder="Paste or type the code..."
            aria-invalid={problems.includes('the code')}
            onChange={(event) => onChange({ code: event.target.value })}
          />
        </div>
      )}

      <fieldset className={styles.answers}>
        <legend>Answers: pick the correct one, and switch on &lt;/&gt; for an answer that is code</legend>
        <div className={`${styles.answerGrid} ${hasCodeAnswers ? styles.oneColumn : ''}`}>
          {item.options.map((option, index) => {
            const isCode = item.codeOptions[index];
            const isCorrect = item.correctAnswer === index;
            const inputProps = {
              value: option,
              'aria-label': `Answer ${letter(index)}`,
              'aria-invalid': problems.length > 0 && !option.trim(),
              placeholder: `Answer ${letter(index)}`,
              onChange: (event) => setOption(index, event.target.value),
            };
            return (
              <div
                key={index}
                className={`${styles.answer} ${isCorrect ? styles.answerCorrect : ''}`}
              >
                <input
                  type="radio"
                  name={`${id}-correct`}
                  checked={isCorrect}
                  aria-label={`Answer ${letter(index)} is the correct one`}
                  onChange={() => onChange({ correctAnswer: index })}
                />
                <span className={styles.letter}>{letter(index)}.</span>
                {isCode ? (
                  <textarea
                    {...inputProps}
                    className={styles.codeInput}
                    rows={Math.max(2, option.split('\n').length)}
                    spellCheck={false}
                  />
                ) : (
                  <input type="text" {...inputProps} />
                )}
                <button
                  type="button"
                  className={`${styles.codeToggle} ${isCode ? styles.codeToggleOn : ''}`}
                  aria-pressed={isCode}
                  aria-label={`Answer ${letter(index)} is code`}
                  title="This answer is code"
                  onClick={() => toggleCodeOption(index)}
                >
                  &lt;/&gt;
                </button>
              </div>
            );
          })}
        </div>
      </fieldset>

      {problems.length > 0 && (
        <p className="field-error">Missing: {problems.join(', ')}</p>
      )}
    </section>
  );
}
