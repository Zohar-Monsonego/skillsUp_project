import { useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProgram } from "../../api/programs.api.js";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import { PATHS, QUERY_KEYS } from "../../constants.js";
import StepDetails from "./StepDetails.jsx";
import StepTopics from "./StepTopics.jsx";
import StepContent from "./StepContent.jsx";
import ProgramSummary from "./ProgramSummary.jsx";
import styles from "./ProgramBuilder.module.css";

const STEPS = ["Details", "Topics and skills", "Content and questions"];

export default function ProgramBuilder() {
  const [programDetails, setProgramDetails] = useState({
    name: "",
    description: "",
    targetScore: 80,
    published: false,
    topics: [],
    joinCode: "",
  });
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  const handleProgramDetailsChange = (details) => {
    setProgramDetails(details);
  };
  const queryClient = useQueryClient();
  const saveDraft = useMutation({
    mutationFn: createProgram,
    onSuccess: (saved) => {
      // The server's answer has the join code and the ids of topics and skills
      setProgramDetails(saved);
      setStep(2);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.programs });
    },
  });

  // Leaving step 2 saves the draft, because file uploads need topic ids.
  // Updating a saved draft (PUT) is added on day 3.
  const goNext = () => {
    if (step === 1 && !programDetails._id) saveDraft.mutate(programDetails);
    else setStep(step + 1);
  };
  const goBack = () => (isFirst ? navigate(PATHS.teacher) : setStep(step - 1));

  return (
    <main className={`page ${styles.root}`}>
      <h1>Create training program</h1>

      <ol className={styles.stepper}>
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={index === step ? styles.current : styles.step}
            aria-current={index === step ? "step" : undefined}
          >
            <span className={styles.number}>{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className={styles.body}>
        <div className={styles.content}>
          <Card>
            <h2>{step === 0 ? "Program details" : STEPS[step]}</h2>
            {step === 0 && (
              <StepDetails
                details={programDetails}
                onDetailsChange={handleProgramDetailsChange}
              />
            )}
            {step === 1 && (
              <StepTopics
                details={programDetails}
                onDetailsChange={handleProgramDetailsChange}
              />
            )}
            {isLast && <StepContent />}
          </Card>
        </div>
        {isLast && (
          <aside className={styles.summary}>
            <Card highlight>
              <ProgramSummary joinCode={programDetails.joinCode} />
            </Card>
          </aside>
        )}
      </div>

      {saveDraft.isError && step === 1 && (
        <p className="message message-error" role="alert">
          {saveDraft.error.message}
        </p>
      )}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={goBack}>
          <ArrowLeft size={18} aria-hidden="true" />
          {isFirst ? "Back to home" : "Back"}
        </Button>
        {/* Publishing is added on day 5 */}
        <Button onClick={goNext} disabled={isLast || saveDraft.isPending}>
          {isLast ? "Save and publish" : "Continue"}
          {!isLast && <ArrowRight size={18} aria-hidden="true" />}
        </Button>
      </div>
    </main>
  );
}