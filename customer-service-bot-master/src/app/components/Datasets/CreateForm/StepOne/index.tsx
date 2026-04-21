import { type FC, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Button, Table, Input } from '@arco-design/web-react';

import classNames from '@/utils/classnames';
import { DataSourceType } from '@/types/datasets';
import type { FileInfo } from '@/types/file';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';

import FileUploader from '@/app/components/FileUploader';
import PreviewTable from './PreviewTable';
import CreateEmptyDatasetModal from './CreateEmptyDatasetModal';

import useRequest from '@/hooks/useRequest';
import { fetchUploadFileConfig, previewFile } from '@/services/file';
import { createDataset } from '@/services/datasets';

import IconFileDoc from '@/assets/icons/fileText.svg';
import IconFileExcel from '@/assets/icons/fileExcel.svg';
import IconFolderPlus from '@/assets/icons/folderPlus.svg';

import style from '../../style.module.css';

type StepOneProps = {
    className?: string;
    datasetId?: string;
    dataSourceType: DataSourceType;
    fileList: FileInfo[];
    updateFileList: (files: FileInfo[]) => void;
    updateFile: (fileItem: FileInfo, progress: number, list: FileInfo[]) => void;
    onChangeType: (type: DataSourceType) => void;
    onChangeStep: () => void;
    onChangeDatasetName: (name: string) => void;
};

const StepOne: FC<StepOneProps> = ({
    className,
    datasetId,
    dataSourceType: createPageDataSourceType,
    fileList,
    updateFileList,
    updateFile,
    onChangeType,
    onChangeStep,
    onChangeDatasetName,
}) => {
    const { t } = useTranslation();
    const router = useRouter();
    const { dataset } = useDatasetDetailContext();
    const shouldShowDataSourceTypeModule = !datasetId || (datasetId && !dataset?.data_source_type);
    const isInCreatePage = shouldShowDataSourceTypeModule;
    const dataSourceType = isInCreatePage ? createPageDataSourceType : dataset?.data_source_type;

    //  获取上传配置
    const { data: uploadConfigResponse } = useRequest(fetchUploadFileConfig, {
        manual: false,
    });

    const supportedParseTypes = useMemo(() => {
        const typeMap = {};
        const parseTypes = uploadConfigResponse?.info?.supported_parse_types || [];
        parseTypes.forEach((item) => {
            typeMap[item] = true;
        });
        return typeMap;
    }, [uploadConfigResponse]);

    const [currentFile, setCurrentFile] = useState<FileInfo | undefined>();
    const updateCurrentFile = (file: FileInfo) => {
        setCurrentFile(file);
    };

    const [createModalVisible, setCreateModalVisible] = useState(false);

    const handleChangeType = (type: DataSourceType) => {
        onChangeType(type);
    };

    const [datasetName, setDatasetName] = useState<string>(''); // 知识库名称

    const handleChangeDatasetName = (name: string) => {
        setDatasetName(name);
        onChangeDatasetName(name);
    };

    useEffect(() => {
        if (currentFile) {
            (async () => {
                const res = previewFile(currentFile.file_id);
                console.log('file res:', res);
            })();
        }
    }, [currentFile]);

    const nextDisabled = useMemo(() => {
        if (dataSourceType === DataSourceType.IMAGE_TEXT) {
            if (!datasetName) {
                return true;
            }
            return false;
        }
        if (!fileList.length) return true;
        if (fileList.some((file) => !file.file_id)) return true;
        return false;
    }, [fileList, dataSourceType, datasetName]);

    const onClickBack = () => {
        router.push(`/datasets/documents/?datasetId=${datasetId}`);
    };

    return (
        <div className={className}>
            <div className={classNames(style.stepContent, 'border-b border-gray-200')}>
                {shouldShowDataSourceTypeModule && (
                    <>
                        <h2 className={style.stepContentHeader}>{t('datasetCreation.steps.one')}</h2>
                        <div className="flex items-center gap-4 mb-6">
                            {supportedParseTypes[DataSourceType.FILE] && (
                                <div
                                    className={classNames(style.dataSourceItem, dataSourceType === DataSourceType.FILE && style.active)}
                                    onClick={() => handleChangeType(DataSourceType.FILE)}
                                >
                                    <i className={classNames(style.dataSourceItemIcon, dataSourceType === DataSourceType.FILE && style.active)}>
                                        <IconFileDoc />
                                    </i>
                                    <span className="ml-2">{t('datasetCreation.stepOne.dataSourceType.file')}</span>
                                </div>
                            )}
                            {supportedParseTypes[DataSourceType.FAQ] && (
                                <div
                                    className={classNames(style.dataSourceItem, dataSourceType === DataSourceType.FAQ && style.active)}
                                    onClick={() => handleChangeType(DataSourceType.FAQ)}
                                >
                                    <i className={classNames(style.dataSourceItemIcon, dataSourceType === DataSourceType.FAQ && style.active)}>
                                        <IconFileExcel />
                                    </i>
                                    <span className="ml-2">{t('datasetCreation.stepOne.dataSourceType.table')}</span>
                                </div>
                            )}
                            <div
                                className={classNames(style.dataSourceItem, dataSourceType === DataSourceType.IMAGE_TEXT && style.active)}
                                onClick={() => handleChangeType(DataSourceType.IMAGE_TEXT)}
                            >
                                <i className={classNames(style.dataSourceItemIcon, dataSourceType === DataSourceType.IMAGE_TEXT && style.active)}>
                                    <IconFileDoc />
                                </i>
                                <span className="ml-2">{t('datasetCreation.stepOne.dataSourceType.imageText')}</span>
                            </div>
                        </div>
                    </>
                )}
                <>
                    {dataSourceType === DataSourceType.IMAGE_TEXT ? (
                        <div>
                            <label htmlFor="datasetName" className="text-sm font-medium leading-6 text-neutral-850 cursor-pointer">
                                {t('datasetCreation.stepOne.modal.input')}
                            </label>
                            <Input
                                id="datasetName"
                                value={datasetName}
                                className="mt-1"
                                placeholder={t('datasetCreation.stepOne.modal.placeholder')}
                                onChange={handleChangeDatasetName}
                            />
                        </div>
                    ) : (
                        <div className={style.stepContentSection}>
                            <h3 className={style.stepContentSectionTitle}>{t('datasetCreation.stepOne.uploader.title')}</h3>
                            <div className={style.stepContentSectionBox}>
                                <FileUploader
                                    fileUploadConfig={uploadConfigResponse?.info}
                                    fileList={fileList}
                                    parseType={dataSourceType}
                                    prepareFileList={updateFileList}
                                    onUpdateFileList={updateFileList}
                                    onUpdateFile={updateFile}
                                    onPreview={updateCurrentFile}
                                />
                            </div>
                        </div>
                    )}
                </>
                <div className={style.stepAction}>
                    {datasetId && (
                        <Button className={style.stepActionBtn} onClick={onClickBack}>
                            {t('common.operation.cancel')}
                        </Button>
                    )}
                    <Button className={style.stepActionBtn} disabled={nextDisabled} type="primary" onClick={onChangeStep}>
                        {t('datasetCreation.stepOne.button')}
                    </Button>
                </div>
            </div>
            {!datasetId && (
                <div className={style.stepFooter}>
                    <div className="flex items-center cursor-pointer">
                        <IconFolderPlus />
                        <span className="ml-1 text-xs leading-5 text-primary-600" onClick={() => setCreateModalVisible(true)}>
                            {t('datasetCreation.stepOne.emptyDatasetCreation')}
                        </span>
                    </div>
                </div>
            )}
            {dataSourceType === DataSourceType.FAQ && currentFile && <PreviewTable file={currentFile} />}
            <CreateEmptyDatasetModal visible={createModalVisible} onClose={() => setCreateModalVisible(false)} />
        </div>
    );
};

export default StepOne;
