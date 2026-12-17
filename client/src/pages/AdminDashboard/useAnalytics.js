// Owner: Dev A (א)

import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../api/analytics.api.js';
import { QUERY_KEYS } from '../../constants.js';
import { USE_DEMO_ANALYTICS, demoAnalytics, demoRequest } from './demoData.js';

function fetchDemoAnalytics(programId) {
  const analytics = demoAnalytics[programId];
  if (!analytics) return Promise.reject(new Error('No demo data for this program'));
  return demoRequest(analytics);
}

// The class data of one program. Overview and Students use the same key,
// so moving between them does not load it again.
export default function useAnalytics(programId) {
  return useQuery({
    queryKey: QUERY_KEYS.analytics(programId),
    queryFn: () => (USE_DEMO_ANALYTICS ? fetchDemoAnalytics(programId) : getAnalytics(programId)),
  });
}
