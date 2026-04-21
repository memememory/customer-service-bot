'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useMount } from 'ahooks';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import useRequest from '@/hooks/useRequest';
import { queryDataset } from '@/services/datasets';
// import { queryFileMoreInfo } from '@/services/file';
// import { RecallTestRecord, DocumentSectionInfo } from '@/types/datasets';

import Loading from '@/app/components/Widget/Loading';
import DocumentHeader from './DocumentHeader';
import DocumentList from './DocumentList';

const DocumentsLayout = ({ children }: { children: ReactNode }) => {
    const pathname = usePathname();
    const isInDetailPage = pathname.includes('/detail');
    const isInAddPage = pathname.includes('/add');

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    // const fileId = searchParams.get('fileId');

    const { dataset, fileMoreInfo, mutateFileMoreInfo } = useDatasetDetailContext();

    // const { data: datasetRes, runAsync: getDatasetInfo } = useRequest(queryDataset);
    // const { data: fileMoreInfoRes, runAsync: getFileMoreInfo } = useRequest(queryFileMoreInfo);

    // useMount(async () => {
    //     // if (!isInDetailPage && datasetId) {
    //     //     await getDatasetInfo({ id: datasetId });
    //     // }
    //     await getDatasetInfo({ id: datasetId });
    // });

    // useEffect(() => {
    //     (async () => {
    //         if (isInDetailPage && fileId) {
    //             await getFileMoreInfo(fileId);
    //         }
    //     })();
    // }, [isInDetailPage, fileId]);

    return (
        <>
            {!isInAddPage && (
                <DocumentHeader
                    datasetName={dataset?.name}
                    description={dataset?.description}
                    fileMoreInfo={fileMoreInfo}
                    mutateInfo={mutateFileMoreInfo}
                />
            )}
            {children}
        </>
    );
};

export default DocumentsLayout;
