// The AI chat that opens from any page: a round button in the corner, and the chat above it.
// Each page decides if it has the assistant, and about which program, with useAssistant
// (context/AssistantContext.jsx). This component only shows what the page asked for.

import { useEffect, useRef, useState } from 'react';
import { Bot, X } from 'lucide-react';
import Button from './Button.jsx';
import ChatPanel from './ChatPanel.jsx';
import ProgramSelect from '../pages/AdminDashboard/ProgramSelect.jsx';
import { useAssistantConfig } from '../context/AssistantContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLES } from '../constants.js';
import styles from './AssistantWidget.module.css';

export default function AssistantWidget() {
  const config = useAssistantConfig();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  // The chat is created on the first open, and then stays while it is closed,
  // so a reply that is being written goes on, and the scroll stays where it was
  const [started, setStarted] = useState(false);
  // The program picked in the chat's own list, until the page changes its program
  const [pickedId, setPickedId] = useState(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  const visible = Boolean(config && user);
  const docked = visible && open && Boolean(config.docked);

  // A page without the assistant (a running quiz) closes it, so it is not open when it comes back
  useEffect(() => {
    if (!visible) setOpen(false);
  }, [visible]);

  useEffect(() => {
    setPickedId(null);
  }, [config?.programId]);

  // Room at the bottom of the page for the round button, and at the side for the docked panel
  useEffect(() => {
    document.body.classList.toggle('has-assistant', visible);
    document.body.classList.toggle('assistant-docked', docked);
    return () => document.body.classList.remove('has-assistant', 'assistant-docked');
  }, [visible, docked]);

  // On open, the cursor goes to the message box
  useEffect(() => {
    if (open) panelRef.current?.querySelector('textarea:not(:disabled)')?.focus();
  }, [open]);

  if (!visible) return null;

  const title = user.role === ROLES.TEACHER ? 'AI Assistant' : 'AI Tutor';
  const programs = config.programs ?? [];
  const programId = programs.some((program) => program._id === pickedId)
    ? pickedId
    : (config.programId ?? programs[0]?._id);
  const selectedProgram = programs.find((program) => program._id === programId);

  function openChat() {
    setStarted(true);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    // The round button is drawn again after this render: give it the focus then
    requestAnimationFrame(() => buttonRef.current?.focus());
  }

  function handleKeyDown(event) {
    // The program list closes itself on Escape, and marks the event as handled
    if (event.key === 'Escape' && !event.defaultPrevented) close();
  }

  const closeButton = (
    <Button variant="icon" aria-label={`Close ${title}`} title="Close" onClick={close}>
      <X size={20} aria-hidden="true" />
    </Button>
  );

  return (
    <>
      {!open && (
        <button
          ref={buttonRef}
          type="button"
          className={styles.openButton}
          aria-label={`Open ${title}`}
          title={title}
          onClick={openChat}
        >
          <Bot size={26} aria-hidden="true" />
        </button>
      )}

      {started && (
        <div
          ref={panelRef}
          className={`${styles.panel} ${config.docked ? styles.docked : ''} ${
            open ? '' : styles.closed
          }`}
          inert={!open}
          onKeyDown={handleKeyDown}
        >
          {config.unavailable || !programId ? (
            <section className={styles.unavailable} aria-label={title}>
              <header className={styles.unavailableHeader}>
                <div className={styles.unavailableTitle}>
                  <Bot size={20} aria-hidden="true" />
                  <h3>{title}</h3>
                </div>
                {closeButton}
              </header>
              <p className={`muted ${styles.unavailableText}`}>
                {config.unavailable ?? 'There is no program to chat about yet.'}
              </p>
            </section>
          ) : (
            <ChatPanel
              programId={programId}
              fill
              headerActions={closeButton}
              suggestions={config.suggestions}
              toolbar={
                programs.length > 1 && (
                  <ProgramSelect
                    programs={programs}
                    selectedProgram={selectedProgram}
                    onSelectProgram={setPickedId}
                  />
                )
              }
            />
          )}
        </div>
      )}
    </>
  );
}
