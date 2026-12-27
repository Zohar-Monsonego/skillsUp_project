// Owner: Dev A (א)

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, Users, Layers, Plus } from 'lucide-react';
import Sidebar from '../../components/Sidebar.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Button from '../../components/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAssistant } from '../../context/AssistantContext.jsx';
import { getPrograms } from '../../api/programs.api.js';
import { PATHS, QUERY_KEYS } from '../../constants.js';
import Overview from './Overview.jsx';
import Students from './Students.jsx';
import Programs from './Programs.jsx';
import styles from './AdminDashboard.module.css';

// The sections of the teacher home page, in the order they appear in the sidebar.
// The AI assistant is not a section: it opens from the button in the corner (AssistantWidget).
const VIEWS = {
  overview: { label: 'Overview', icon: LayoutGrid, Component: Overview },
  students: { label: 'Students', icon: Users, Component: Students },
  programs: { label: 'Programs', icon: Layers, Component: Programs },
};

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('overview');
  // Shared by Overview and Students, so the choice stays when moving between them
  const [selectedProgramId, setSelectedProgramId] = useState(null);

  const programsQuery = useQuery({ queryKey: QUERY_KEYS.programs, queryFn: getPrograms });
  const programs = programsQuery.data ?? [];
  // The first program until the teacher picks one, or if the picked one is gone
  const selectedProgram =
    programs.find((program) => program._id === selectedProgramId) ?? programs[0];

  // The assistant starts with the program selected here, and has its own list to switch
  useAssistant(
    selectedProgram
      ? {
          programs: programs.map(({ _id, name }) => ({ _id, name })),
          programId: selectedProgram._id,
        }
      : null,
  );

  const items = Object.entries(VIEWS).map(([key, { label, icon }]) => ({
    label,
    icon,
    active: key === activeView,
    onClick: () => setActiveView(key),
  }));

  return (
    <div className="layout">
      <Sidebar items={items} roleLabel="Teacher" onLogout={logout} />
      <main className={`page ${styles.root}`}>{renderContent()}</main>
    </div>
  );

  function renderContent() {
    if (programsQuery.isPending) {
      return <p className="muted">Loading programs...</p>;
    }

    if (programsQuery.isError) {
      return <p className="message message-error">{programsQuery.error.message}</p>;
    }

    // A new teacher: instead of the sections, one way forward
    if (programs.length === 0) {
      return (
        <EmptyState
          title="No programs yet"
          text="Create your first training program. Then share its join code with your students."
          action={
            <div className={styles.emptyAction}>
              <Button onClick={() => navigate(PATHS.newProgram)}>
                <Plus size={20} aria-hidden="true" /> Create your first program
              </Button>
            </div>
          }
        />
      );
    }

    const { Component } = VIEWS[activeView];
    return (
      <Component
        programs={programs}
        selectedProgram={selectedProgram}
        onSelectProgram={setSelectedProgramId}
      />
    );
  }
}
