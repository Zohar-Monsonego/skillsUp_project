// Owner: Dev A (א)

import ChatPanel from '../../components/ChatPanel.jsx';
import ProgramSelect from './ProgramSelect.jsx';

// The teacher's AI assistant, about the program that is selected
export default function Assistant({ programs, selectedProgram, onSelectProgram }) {
  return (
    <section className="stack">
      <div className="row-between">
        <h1>AI Assistant</h1>
        <ProgramSelect
          programs={programs}
          selectedProgram={selectedProgram}
          onSelectProgram={onSelectProgram}
        />
      </div>
      <ChatPanel programId={selectedProgram._id} />
    </section>
  );
}
