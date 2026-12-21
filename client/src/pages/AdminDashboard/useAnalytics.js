// Owner: Dev A (א)

import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../api/analytics.api.js';
import { QUERY_KEYS } from '../../constants.js';
import { USE_DEMO_ANALYTICS, demoAnalytics, demoRequest } from './demoData.js';

// A real program (a MongoDB id) has no demo data of its own, so it gets one of the demo sets,
// chosen by its id: always the same set for the same program, different sets for others.
function pickDemoSet(programId) {
  const sets = Object.values(demoAnalytics);
  const sum = [...programId].reduce((total, char) => total + char.charCodeAt(0), 0);
  return sets[sum % sets.length];
}

function fetchDemoAnalytics(programId) {
  return demoRequest(demoAnalytics[programId] ?? pickDemoSet(programId));
}

// The class data of one program. Overview and Students use the same key,
// so moving between them does not load it again.
export default function useAnalytics(programId) {
  return useQuery({
    queryKey: QUERY_KEYS.analytics(programId),
    queryFn: () => (USE_DEMO_ANALYTICS ? fetchDemoAnalytics(programId) : getAnalytics(programId)),
  });
}
