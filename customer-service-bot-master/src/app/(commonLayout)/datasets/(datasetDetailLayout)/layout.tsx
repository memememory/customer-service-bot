'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useMount } from 'ahooks';

import DatasetDetailContext from '@/context/DatasetDetailContext';
import RecallTestContext from '@/context/RecallTestContext';
import useRequest from '@/hooks/useRequest';
import { queryDataset } from '@/services/datasets';
import { queryFileMoreInfo } from '@/services/file';
import { RecallTestRecord, DocumentSectionInfo } from '@/types/datasets';

import Loading from '@/app/components/Widget/Loading';
import PageContent from '@/app/components/CommonLayout/PageContent';
import DetailNav from './DetailNav';
// import DetailHeader from './DetailHeader';
// import DetailTabs from './DetailTabs';
// import DetailMetadata from './documents/detail/DetailMetadata';
// import RecallTestCardList from '@/app/components/Datasets/RecallTest/RecallTestCardList';

const DetailLayout = ({ children }: { children: ReactNode }) => {
    // const [currentPage, setCurrentPage] = useState('documents');

    const pathname = usePathname();
    const isInDetailPage = pathname.includes('/detail');
    // const isInRecallTestPage = pathname.includes('/recallTest');
    // const isInAddPage = pathname.includes('/add');

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const fileId = searchParams.get('fileId');

    const { data: datasetRes, error, runAsync: getDatasetInfo } = useRequest(queryDataset);
    const { data: fileMoreInfo, runAsync: getFileMoreInfo } = useRequest(queryFileMoreInfo);

    // const [docSectionList, setDocSectionList] = useState<DocumentSectionInfo[]>([]);
    // const [recallResultList, setRecallResultList] = useState<RecallTestRecord[]>([]);

    // const onChangeNav = (val: string) => {
    //     setCurrentPage(val);
    // };

    // const reloadFileMoreInfo = async () => {
    //     if (fileId) {
    //         await getFileMoreInfo(fileId);
    //     }
    // };

    useMount(async () => {
        // if (!isInDetailPage && datasetId) {
        //     await getDatasetInfo({ id: datasetId });
        // }
        await getDatasetInfo({ id: datasetId });
    });

    useEffect(() => {
        (async () => {
            if (isInDetailPage && fileId) {
                await getFileMoreInfo(fileId);
            }
        })();
    }, [isInDetailPage, fileId]);

    if (!datasetRes && !error) return <Loading />;

    return (
        <PageContent className="px-6 pt-6">
            <DetailNav />
            <DatasetDetailContext.Provider
                value={{
                    indexingTechnique: datasetRes?.indexing_technique,
                    dataset: datasetRes,
                    mutateDatasetRes: () => getDatasetInfo({ id: datasetId }),
                    // docSectionList,
                    // setDocSectionList,
                    documentInfo: fileMoreInfo?.basic_info,
                    fileMoreInfo,
                    mutateFileMoreInfo: () => getFileMoreInfo(fileId),
                }}
            >
                {children}
            </DatasetDetailContext.Provider>
        </PageContent>
    );
};

export default DetailLayout;
