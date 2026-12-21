import { useState } from 'react';
import ChatPanel from '../../components/ChatPanel.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import ProgramSelect from '../AdminDashboard/ProgramSelect.jsx';

// The student's AI tutor, about one of the courses she joined.
// programs: the courses from GET /api/student/dashboard
export default function StudentAssistant({ programs }) {
  const [selectedProgramId, setSelectedProgramId] = useState(null);

  if (programs.length === 0) {
    return (
      <EmptyState
        title="No courses yet"
        text="Join a course with the code from your teacher. Then you can ask the AI tutor about it."
      />
    );
  }

  // The first course until the student picks one, or if the picked one is gone
  const selectedProgram =
    programs.find((program) => program._id === selectedProgramId) ?? programs[0];

  return (
    <section className="stack">
      <div className="row-between">
        <h1>AI Tutor</h1>
        <ProgramSelect
          programs={programs}
          selectedProgram={selectedProgram}
          onSelectProgram={setSelectedProgramId}
        />
      </div>
      <ChatPanel programId={selectedProgram._id} />
    </section>
  );
}
