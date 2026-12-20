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
import { PATHS, QUERY_KEYS } from '../../constants.js';
import StepDetails from './StepDetails.jsx';
import StepTopics from './StepTopics.jsx';
import StepContent from './StepContent.jsx';
import ProgramSummary from './ProgramSummary.jsx';
import styles from './ProgramBuilder.module.css';

const STEPS = ['Details', 'Topics and skills', 'Content and questions'];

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
  const navigate = useNavigate();
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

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
      setStep(2);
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

  // Leaving step 2 saves the program, because file uploads need topic ids
  const goNext = () => {
    if (step === 1) saveDraft.mutate(programDetails);
    else setStep(step + 1);
  };
  const goBack = () => (isFirst ? navigate(PATHS.teacher) : setStep(step - 1));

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
            {isLast && (
              <StepContent details={programDetails} onDetailsChange={handleProgramDetailsChange} />
            )}
          </Card>
        </div>
        {isLast && (
          <aside className={styles.summary}>
            <Card highlight>
              <ProgramSummary details={programDetails} />
            </Card>
          </aside>
        )}
      </div>

      {saveDraft.isError && step === 1 && (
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
          <Button onClick={() => publish.mutate()} disabled={publish.isPending}>
            <CheckCircle2 size={18} aria-hidden="true" />
            Save and publish
          </Button>
        ) : (
          <Button onClick={goNext} disabled={saveDraft.isPending}>
            Continue
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
    </main>
  );
}
