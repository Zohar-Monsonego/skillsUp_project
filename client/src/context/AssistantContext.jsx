// Which AI chat the floating assistant shows, decided by the page that is open.
// A page that does not call useAssistant has no assistant (the login page, a running quiz).
//
// useAssistant({
//   programs: [{ _id, name }],  // optional: more than one shows a program list in the chat
//   programId,                  // the program the chat starts with
//   docked: true,               // optional: a panel at the side, which does not cover the page
//   unavailable: 'text',        // optional: the button is there, but the chat shows this text
//   suggestions: ['...'],       // optional: instead of the default suggestions of the role
// });
// useAssistant(null) hides the assistant.

import { createContext, useContext, useEffect, useState } from 'react';

const ConfigContext = createContext(null);
const SetConfigContext = createContext(() => {});

export function AssistantProvider({ children }) {
  const [config, setConfig] = useState(null);
  return (
    <SetConfigContext.Provider value={setConfig}>
      <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>
    </SetConfigContext.Provider>
  );
}

export function useAssistantConfig() {
  return useContext(ConfigContext);
}

export function useAssistant(config) {
  const setConfig = useContext(SetConfigContext);
  // The text of the config, so a new object with the same values does not set it again
  const key = config ? JSON.stringify(config) : null;

  useEffect(() => {
    setConfig(key ? JSON.parse(key) : null);
    // Moving to a page without the assistant hides it. Moving between two pages that both
    // have it: React sets null and the new config in the same render, so nothing blinks.
    return () => setConfig(null);
  }, [key, setConfig]);
}
