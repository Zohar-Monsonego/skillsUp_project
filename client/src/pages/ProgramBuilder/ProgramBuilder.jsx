// Owner: Dev B (ב)

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProgram, getProgram, updateProgram } from '../../api/programs.api.js';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, LayoutGrid, Users } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Sidebar from '../../components/Sidebar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAssistant } from '../../context/AssistantContext.jsx';
import { PATHS, QUERY_KEYS } from '../../constants.js';
import StepDetails from './StepDetails.jsx';
import StepTopics from './StepTopics.jsx';
import StepContent from './StepContent.jsx';
import StepQuestions from './StepQuestions.jsx';
import ProgramSummary from './ProgramSummary.jsx';
import styles from './ProgramBuilder.module.css';

const STEPS = ['Details', 'Topics and skills', 'Study material', 'Questions'];
// Index of each step, for the code below
const STEP = { DETAILS: 0, TOPICS: 1, MATERIAL: 2, QUESTIONS: 3 };

const NEW_PROGRAM = {
  name: '',
  description: '',
  targetScore: 80,
  published: false,
  topics: [],
  joinCode: '',
};

// The teacher sidebar around every state of the page. All its links lead to the teacher home page.
function Shell({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const goHome = () => navigate(PATHS.teacher);
  const items = [
    { label: 'Overview', icon: LayoutGrid, onClick: goHome },
    { label: 'Students', icon: Users, onClick: goHome },
    { label: 'Programs', icon: Layers, active: true, onClick: goHome },
  ];
  return (
    <div className="layout">
      <Sidebar items={items} roleLabel="Teacher" onLogout={logout} />
      {children}
    </div>
  );
}

// /teacher/programs/new starts empty. /teacher/programs/:id/edit loads the saved program.
export default function ProgramBuilder() {
  const { id } = useParams();
  const { data, isPending, error } = useQuery({
    queryKey: QUERY_KEYS.program(id),
    queryFn: () => getProgram(id),
    enabled: Boolean(id),
    gcTime: 0, // every visit loads the program again, so the form never starts from old data
  });

  if (id && isPending) {
    return (
      <Shell>
        <main className="page">
          <p className="muted">Loading the program...</p>
        </main>
      </Shell>
    );
  }
  if (id && error) {
    return (
      <Shell>
        <main className="page">
          <p className="message message-error" role="alert">
            {error.message}
          </p>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <Builder key={id ?? 'new'} initial={id ? data : NEW_PROGRAM} isEdit={Boolean(id)} />
    </Shell>
  );
}

function Builder({ initial, isEdit }) {
  const [programDetails, setProgramDetails] = useState(initial);
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState('');
  // The open topic in the Questions step has changes that are not saved yet
  const [questionsDirty, setQuestionsDirty] = useState(false);
  const navigate = useNavigate();
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  const firstTopic = programDetails.topics[0]?.name?.trim();
  // The AI assistant, as a panel at the side, so it does not cover the form.
  // The chat belongs to a saved program: a new one is saved when leaving the topics step.
  useAssistant(
    programDetails._id
      ? {
          programId: programDetails._id,
          docked: true,
          // The AI writes questions as an import file (server/services/chatPrompts.js)
          suggestions: [
            firstTopic
              ? `Write 5 questions for the topic "${firstTopic}" as an import file`
              : 'Write 5 questions as an import file',
            'Check my study text and suggest what to add',
            'Suggest good wrong options for a question',
          ],
        }
      : {
          docked: true,
          unavailable:
            'The assistant opens after the topics are saved: fill in the details and the topics, then click Next.',
        },
  );

  const handleProgramDetailsChange = (details) => {
    setProgramDetails(details);
  };

  const queryClient = useQueryClient();
  const saveDraft = useMutation({
    // A program that already has an _id is updated, a new one is created
    mutationFn: (details) =>
      details._id ? updateProgram(details._id, details) : createProgram(details),
    onSuccess: (saved) => {
      // The server's answer has the join code and the ids of topics and skills
      setProgramDetails(saved);
      setStep((current) => current + 1);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.programs });
    },
  });

  // The last step: save the topic texts and publish, so students can join with the code
  const publish = useMutation({
    mutationFn: () => updateProgram(programDetails._id, { ...programDetails, published: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.programs });
      navigate(PATHS.teacher);
    },
  });

  // Checks the details before leaving step 1, so the teacher sees what to fix right here
  const detailsError = () => {
    if (!programDetails.name.trim()) return 'Program name is required';
    const score = Number(programDetails.targetScore);
    if (programDetails.targetScore === '' || !Number.isFinite(score) || score < 0 || score > 100) {
      return 'Target score must be between 0 and 100';
    }
    return '';
  };

  // Leaving the topics step saves the program, because file uploads and questions need topic ids.
  // Leaving the study material saves it too, so the texts are not lost before publishing.
  const goNext = () => {
    const error = step === STEP.DETAILS ? detailsError() : '';
    setFormError(error);
    if (error) return;
    if (step === STEP.TOPICS || step === STEP.MATERIAL) saveDraft.mutate(programDetails);
    else setStep(step + 1);
  };

  // Unsaved questions are lost when the Questions step is left
  const leaveQuestions = () =>
    !questionsDirty || window.confirm('Your changes to the questions are not saved. Discard them?');

  const goBack = () => {
    if (step === STEP.QUESTIONS && !leaveQuestions()) return;
    setFormError('');
    saveDraft.reset();
    publish.reset();
    if (isFirst) navigate(PATHS.teacher);
    else setStep(step - 1);
  };

  return (
    <main className={`page ${styles.root}`}>
      <h1>{isEdit ? 'Edit training program' : 'Create training program'}</h1>

      <ol className={styles.stepper}>
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={index === step ? styles.current : styles.step}
            aria-current={index === step ? 'step' : undefined}
          >
            <span className={styles.number}>{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className={styles.body}>
        <div className={styles.content}>
          <Card>
            <h2>{step === 0 ? 'Program details' : STEPS[step]}</h2>
            {step === 0 && (
              <StepDetails details={programDetails} onDetailsChange={handleProgramDetailsChange} />
            )}
            {step === 1 && (
              <StepTopics details={programDetails} onDetailsChange={handleProgramDetailsChange} />
            )}
            {step === STEP.MATERIAL && (
              <StepContent details={programDetails} onDetailsChange={handleProgramDetailsChange} />
            )}
            {step === STEP.QUESTIONS && (
              <StepQuestions
                details={programDetails}
                onDetailsChange={handleProgramDetailsChange}
                onDirtyChange={setQuestionsDirty}
              />
            )}
          </Card>
        </div>
        {step >= STEP.MATERIAL && (
          <aside className={styles.summary}>
            <Card highlight>
              <ProgramSummary details={programDetails} />
            </Card>
          </aside>
        )}
      </div>

      {formError && step === 0 && (
        <p className="message message-error" role="alert">
          {formError}
        </p>
      )}
      {saveDraft.isError && (step === STEP.TOPICS || step === STEP.MATERIAL) && (
        <p className="message message-error" role="alert">
          {saveDraft.error.message}
        </p>
      )}
      {publish.isError && isLast && (
        <p className="message message-error" role="alert">
          {publish.error.message}
        </p>
      )}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={goBack}>
          <ArrowLeft size={18} aria-hidden="true" />
          {isFirst ? 'Back to home' : 'Back'}
        </Button>
        {isLast ? (
          <Button
            onClick={() => leaveQuestions() && publish.mutate()}
            disabled={publish.isPending}
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            {publish.isPending ? 'Publishing...' : 'Save and publish'}
          </Button>
        ) : (
          <Button onClick={goNext} disabled={saveDraft.isPending}>
            {saveDraft.isPending ? 'Saving...' : 'Continue'}
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
    </main>
  );
}