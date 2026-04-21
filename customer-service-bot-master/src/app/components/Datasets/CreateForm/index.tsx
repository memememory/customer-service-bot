'use client';

import { useState, useCallback, useEffect, use } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'next/navigation';
import { Modal, Steps } from '@arco-design/web-react';
import { DataSourceType, IndexTechniqueType, DatasetInfoResponse, DatasetInfo } from '@/types/datasets';
import { FileInfo, PreviewFileResponse, FileUploadState } from '@/types/file';
import { ModelTypeEnum } from '@/types/model';

import useRequest from '@/hooks/useRequest';
import { previewFile } from '@/services/file';
import { queryDataset } from '@/services/datasets';
import { useDefaultModel } from '@/app/components/ModelProvider/hooks';

import StepOne from './StepOne';
import StepTwo from './StepTwo';
import StepThree from './StepThree';

const Step = Steps.Step;

const DatasetEditForm = () => {
    const { t } = useTranslation();
    const [step, setStep] = useState(1);

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');

    const [dataSourceType, setDataSourceType] = useState<DataSourceType>(DataSourceType.FILE);

    const [indexTypeCache, setIndexTypeCache] = useState(IndexTechniqueType.HIGH_QUALITY);
    const [createRes, setCreateRes] = useState<DatasetInfoResponse | undefined>();
    const [datasetName, setDatasetName] = useState<string>('');

    // const { data: defaultEmbeddingModel } = useDefaultModel(ModelTypeEnum.textEmbedding);

    const updateIndexTypeCache = (type: IndexTechniqueType) => {
        setIndexTypeCache(type);
    };

    const updateCreateResultCache = (res: DatasetInfoResponse) => {
        setCreateRes(res);
    };

    const nextStep = useCallback(() => {
        setStep(step + 1);
    }, [step, setStep]);

    const changeStep = useCallback(
        (delta: number) => {
            setStep(step + delta);
        },
        [step, setStep]
    );

    const [fileList, setFiles] = useState<FileInfo[]>([]);
    const [firstFile, setFirstFile] = useState<FileInfo | null>(null);
    const [filePreviewInfo, setFilePreviewInfo] = useState<PreviewFileResponse | null>(null);

    const updateFileList = (preparedFiles: FileInfo[]) => {
        setFiles(preparedFiles);
    };

    const updateFile = (fileItem: FileInfo, progress: number, list: FileInfo[]) => {
        const targetIndex = list.findIndex((file) => file.file_id === fileItem.file_id);
        list[targetIndex] = {
            ...list[targetIndex],
            progress,
        };
        setFiles([...list]);
    };

    // useEffect(() => {
    //     console.log('--------fileList:', fileList);
    //     if (!firstFile && fileList[0]?.uploadState === FileUploadState.SUCCESS) {
    //         setFirstFile(fileList[0]);
    //     }
    // }, [fileList]);

    // useEffect(() => {
    //     if (firstFile) {
    //         (async () => {
    //             const res = await previewFile(firstFile.file_id);
    //             // TODO 大文件返回预览较慢待优化
    //             setFilePreviewInfo({
    //                 name: firstFile.file.name,
    //                 ext: firstFile.file.name.split('.').pop(),
    //                 text: res.text,
    //             });
    //         })()
    //     }
    // }, [firstFile]);

    const [datasetDetail, setDatasetDetail] = useState<DatasetInfo | null>(null);
    const { runAsync: doQueryDataset } = useRequest(queryDataset);

    useEffect(() => {
        (async () => {
            if (datasetId) {
                const datasetRes = await doQueryDataset({ id: datasetId });
                setDatasetDetail(datasetRes);
            }
        })();
    }, [datasetId]);

    useEffect(() => {
        // 数据源类型变化时，重置文件列表
        if (fileList.length > 0) {
            Modal.confirm({
                title: t('datasetCreation.stepOne.uploader.reset'),
                autoFocus: false,
                style: { width: 350 },
                okButtonProps: { status: 'danger' },
                onOk: () => {
                    setFiles([]);
                },
            });
        }
    }, [dataSourceType]);

    return (
        <>
            <div className="w-[860px] pb-3">
                <Steps current={step}>
                    <Step title={t('datasetCreation.steps.one')} />
                    <Step title={t('datasetCreation.steps.two')} />
                    <Step title={t('datasetCreation.steps.three')} />
                </Steps>
            </div>
            <div className="flex-1 overflow-y-auto">
                <div className="w-[860px]">
                    {step === 1 && (
                        <StepOne
                            datasetId={datasetId}
                            dataSourceType={dataSourceType}
                            onChangeType={setDataSourceType}
                            onChangeStep={nextStep}
                            onChangeDatasetName={setDatasetName}
                            fileList={fileList}
                            updateFile={updateFile}
                            updateFileList={updateFileList}
                        />
                    )}
                    {step === 2 && (!datasetId || (datasetId && !!datasetDetail)) && (
                        <StepTwo
                            // isAPIKeySet={!!defaultEmbeddingModel}
                            onChangeStep={changeStep}
                            datasetId={datasetId}
                            dataSourceType={dataSourceType}
                            fileList={fileList}
                            indexTechniqueType={datasetDetail?.indexing_technique}
                            updateIndexTypeCache={updateIndexTypeCache}
                            updateCreateResultCache={updateCreateResultCache}
                            filePreviewInfo={filePreviewInfo}
                            datasetName={datasetName}
                        />
                    )}
                    {step === 3 && (
                        <StepThree
                            datasetId={datasetId}
                            fileList={fileList}
                            indexTechniqueType={indexTypeCache}
                            creationInfoCache={createRes}
                            dataSourceType={dataSourceType}
                        />
                    )}
                </div>
            </div>
        </>
    );
};

export default DatasetEditForm;
