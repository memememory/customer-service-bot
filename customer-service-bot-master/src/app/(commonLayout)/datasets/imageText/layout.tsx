'use client';

import { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMount } from 'ahooks';

import DatasetDetailContext from '@/context/DatasetDetailContext';
import useRequest from '@/hooks/useRequest';
import { queryDataset } from '@/services/datasets';

import Loading from '@/app/components/Widget/Loading';
import PageContent from '@/app/components/CommonLayout/PageContent';

const DetailLayout = ({ children }: { children: ReactNode }) => {
    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');

    const { data: datasetRes, error, runAsync: getDatasetInfo } = useRequest(queryDataset);

    useMount(async () => {
        await getDatasetInfo({ id: datasetId });
    });

    if (!datasetRes && !error) return <Loading />;

    return (
        <PageContent>
            <DatasetDetailContext.Provider
                value={{
                    dataset: datasetRes,
                }}
            >
                {children}
            </DatasetDetailContext.Provider>
        </PageContent>
    );
};

export default DetailLayout;
