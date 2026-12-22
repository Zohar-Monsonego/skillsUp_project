// Owner: Dev A (א)

import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../api/analytics.api.js';
import { QUERY_KEYS } from '../../constants.js';

// The class data of one program. Overview and Students use the same key,
// so moving between them does not load it again.
export default function useAnalytics(programId) {
  return useQuery({
    queryKey: QUERY_KEYS.analytics(programId),
    queryFn: () => getAnalytics(programId),
  });
}
