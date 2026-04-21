import { createContext, useContext } from 'use-context-selector';
import type { RecallTestRecord } from '@/types/datasets';

const RecallTestContext = createContext<{
    recallResultList?: RecallTestRecord[];
    setRecallResultList?: (recallResultList: RecallTestRecord[]) => void;
}>({});

export const useRecallTestContext = () => useContext(RecallTestContext);

export default RecallTestContext;
