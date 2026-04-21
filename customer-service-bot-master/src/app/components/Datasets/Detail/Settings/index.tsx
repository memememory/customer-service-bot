'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import useRequest from '@/hooks/useRequest';
import { queryFileMoreInfo } from '@/services/file';
import { DocumentInfo } from '@/types/file';

import StepTwo from '@/app/components/Datasets/CreateForm/StepTwo';

const DocSettingsForm = () => {
    const { t } = useTranslation();
    const router = useRouter();

    const pathname = usePathname();
    const isInDetailPage = pathname.includes('/detail');

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const fileId = searchParams.get('fileId');

    const { dataset, documentInfo } = useDatasetDetailContext();

    const { runAsync: getFileMoreInfo, error } = useRequest(queryFileMoreInfo);
    // const [documentInfo, setDocumentInfo] = useState<DocumentInfo | null>(docDetailInfo);

    const handleSave = () => router.push(`/datasets/documents/detail?datasetId=${datasetId}&fileId=${fileId}`);

    const handleCancel = () => router.back();

    // useEffect(() => {
    //     if (!isInDetailPage) {
    //         (async () => {
    //             const res = await getFileMoreInfo(fileId);
    //             setDocumentInfo(res.basic_info)
    //         })()
    //     }
    // }, [datasetId, fileId]);

    return (
        <>
            {dataset && documentInfo && (
                <StepTwo
                    className="overflow-y-auto"
                    datasetId={datasetId}
                    dataSourceType={dataset.data_source_type}
                    fileList={[documentInfo]}
                    indexTechniqueType={dataset?.indexing_technique}
                    isSetting={true}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}
        </>
    );
};

export default DocSettingsForm;
