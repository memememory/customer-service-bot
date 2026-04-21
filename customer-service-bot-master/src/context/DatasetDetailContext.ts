'use client';

import { createContext, useContext } from 'use-context-selector';
import type { DocumentInfo, FileMoreInfoResponse } from '@/types/file';
import type { DatasetInfo, DocumentSectionInfo, IndexTechniqueType } from '@/types/datasets';

const DatasetDetailContext = createContext<{
    indexingTechnique?: IndexTechniqueType;
    dataset?: DatasetInfo;
    mutateDatasetRes?: () => void;
    fileMoreInfo?: FileMoreInfoResponse;
    mutateFileMoreInfo?: () => void;
    // docSectionList?: DocumentSectionInfo[];
    // setDocSectionList?: (list: DocumentSectionInfo[]) => void;
    documentInfo?: DocumentInfo;
}>({});

export const useDatasetDetailContext = () => useContext(DatasetDetailContext);

export default DatasetDetailContext;
