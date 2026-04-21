import { useMemo } from 'react';
import { getSelectedDatasetsMode } from './utils';
import type { DatasetInfo, SelectedDatasetsMode } from '@/types/datasets';

export const useSelectedDatasetsMode = (datasets: DatasetInfo[]) => {
    const selectedDatasetsMode: SelectedDatasetsMode = useMemo(() => {
        return getSelectedDatasetsMode(datasets);
    }, [datasets]);

    return selectedDatasetsMode;
};
