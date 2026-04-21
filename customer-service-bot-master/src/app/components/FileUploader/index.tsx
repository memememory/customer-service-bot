'use client';

import React, { FC, useMemo, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useContext } from 'use-context-selector';
import { Message } from '@arco-design/web-react';
import { AxiosProgressEvent } from 'axios';

import { intersection } from 'lodash-es';
import { fileUploadConfig, supportTableTypes, extensionMap } from '@/common/constants';
import { useI18n } from '@/context/i18n';
import { CustomFile as File, FileInfo, UploadFileConfig, FileUploadState } from '@/types/file';
import { DataSourceType } from '@/types/datasets';

import { LanguagesSupported } from '@/i18n/language';

import { getFileType, fileToBase64, getFileSize, downloadBlob } from '@/utils';
import classNames from '@/utils/classnames';
import useRequest from '@/hooks/useRequest';
import { uploadFile, uploadFileByBase64, downloadFAQTemplate } from '@/services/file';

import FileCard from './FileCard';

import IconUpload from '@/assets/icons/upload.svg';

import style from './style.module.css';

type IFileUploaderProps = {
    fileList: FileInfo[];
    fileUploadConfig?: UploadFileConfig;
    parseType?: DataSourceType;
    titleClassName?: string;
    prepareFileList: (files: FileInfo[]) => void;
    onUpdateFile: (fileItem: FileInfo, progress: number, list: FileInfo[]) => void;
    onUpdateFileList?: (files: FileInfo[]) => void;
    onPreview: (file: FileInfo) => void;
    notSupportBatchUpload?: boolean;
};

const FileUploader: FC<IFileUploaderProps> = ({
    fileList,
    fileUploadConfig,
    parseType,
    prepareFileList,
    onUpdateFile,
    onUpdateFileList,
    onPreview,
    notSupportBatchUpload,
}) => {
    const { t } = useTranslation();
    const { locale } = useI18n();

    const hideUpload = notSupportBatchUpload && fileList.length > 0;

    //  获取上传配置
    // const { data: uploadConfigResponse } = useRequest(fetchUploadFileConfig, {
    //     manual: false,
    // });
    // const supportTextTypes = uploadConfigResponse?.info.supported_exts || [];
    const uploadConfig = useMemo(() => {
        return (
            fileUploadConfig || {
                batch_size: 10,
                file_size_limit: 15 * 1024 * 1024,
                supported_exts: ['txt', 'docx', 'xlsx', 'pdf'],
            }
        );
    }, [fileUploadConfig]);
    const supportFileTypes = uploadConfig.supported_exts || [];

    const onDownloadTemplate = () => {
        downloadFAQTemplate().then((blob) => {
            downloadBlob(blob, 'faq_template.xlsx');
        });
    };

    // 文件上传
    const fileUploaderRef = useRef<HTMLInputElement>(null);
    const selectFiles = () => {
        if (fileUploaderRef.current) fileUploaderRef.current.click();
    };

    const handleTypesName = (types: string[]) => {
        return types
            .map((item) => extensionMap[item] || item) // map to standardized extension
            .map((item) => item.toLowerCase()) // convert to lower case
            .filter((item, index, self) => self.indexOf(item) === index) // remove duplicates
            .map((item) => item.toUpperCase()) // convert to upper case
            .join(locale !== LanguagesSupported[1] ? ', ' : '、');
    };

    // const showSupportFileTypesName = (() => {
    //     return handleTypesName([...supportFileTypes]);
    // })();

    const maxFileSizeText = (() => {
        return getFileSize(uploadConfig.file_size_limit, false);
    })();

    const showSupportFileTypesName = useMemo(() => {
        const fileTypes = parseType === DataSourceType.FAQ ? intersection(supportTableTypes, supportFileTypes) : supportFileTypes;
        return handleTypesName([...fileTypes]);
    }, [supportFileTypes, parseType]);

    const ACCEPTS = useMemo(() => {
        return parseType === DataSourceType.FAQ
            ? intersection(supportTableTypes, supportFileTypes).map((ext: string) => `.${ext}`)
            : supportFileTypes.map((ext: string) => `.${ext}`);
    }, [supportFileTypes, parseType]);

    const fileListRef = useRef<FileInfo[]>([]);

    const fileUpload = async (fileItem: FileInfo) => {
        const formData = new FormData();
        const fileBase64 = await fileToBase64(fileItem.file);

        formData.append('file', fileItem.file);
        // formData.append('file_b64', fileBase64);
        // formData.append('file_name', fileItem.file.name);
        // formData.append('file_ext', getFileType(fileItem.file));
        formData.append('parse_type', parseType);

        const onProgress = (e: AxiosProgressEvent) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                onUpdateFile(fileItem, percent, fileListRef.current);
            }
        };

        const completeFile = {
            file_id: fileItem.file_id,
            file: fileItem.file,
            name: fileItem.file.name,
            progress: -1,
            uploadState: FileUploadState.PROCESSING,
        };
        const index = fileListRef.current.findIndex((item) => item.file_id === fileItem.file_id);

        return uploadFile(formData, onProgress)
            .then((res) => {
                completeFile.file_id = res.file_id;
                completeFile.uploadState = FileUploadState.SUCCESS;
                fileListRef.current[index] = completeFile;
                onUpdateFile(completeFile, 100, fileListRef.current);
                return Promise.resolve({ ...completeFile });
            })
            .catch((err) => {
                completeFile.uploadState = FileUploadState.FAILED;
                onUpdateFile(fileItem, -2, fileListRef.current);
                return Promise.resolve({ ...fileItem });
            });
    };

    const uploadBatchFiles = (batchFiles: FileInfo[]) => {
        batchFiles.forEach((batchFile) => (batchFile.progress = 0));
        return Promise.all(batchFiles.map(fileUpload));
    };

    const uploadMultipleFiles = async (files: FileInfo[]) => {
        const batchCountLimit = uploadConfig.batch_size;
        const length = files.length;
        let start = 0;
        let end = 0;

        while (start < length) {
            if (start + batchCountLimit > length) {
                end = length;
            } else {
                end = start + batchCountLimit;
            }
            const batchFiles = files.slice(start, end);
            await uploadBatchFiles(batchFiles);
            start = end;
        }
    };

    const isValidFile = useCallback(
        (file: File) => {
            const { size } = file;
            const ext = `.${getFileType(file)}`;

            const isValidType = ACCEPTS.includes(ext.toLowerCase());
            if (!isValidType) {
                Message.error(t('datasetCreation.stepOne.uploader.validation.typeError'));
                return false;
            }
            const isValidSize = size <= uploadConfig.file_size_limit;

            if (!isValidSize) {
                Message.error(t('datasetCreation.stepOne.uploader.validation.size', { size: maxFileSizeText }));
                return false;
            }
            return true;
        },
        [uploadConfig]
    );

    const initUpload = (files: File[]) => {
        if (!files.length) return;

        if (files.length + fileList.length > uploadConfig.batch_size) {
            Message.error(t('datasetCreation.stepOne.uploader.validation.filesNumber', { filesNumber: uploadConfig.batch_size }));
            return;
        }

        const preparedFiles = files.map((file, index) => ({
            file_id: `file-${index}-${Date.now()}`,
            file,
            name: file.name,
            size: file.size,
            progress: -1,
            uploadState: FileUploadState.PENDING,
        }));

        const newFiles = [...fileListRef.current, ...preparedFiles];
        prepareFileList(newFiles);

        fileListRef.current = newFiles;

        uploadMultipleFiles(preparedFiles);
    };

    const onChangeFile = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = [...(e.target.files ?? [])] as File[];
            initUpload(files.filter(isValidFile));
        },
        [isValidFile, initUpload]
    );

    const removeFile = (fileId: string) => {
        if (fileUploaderRef.current) fileUploaderRef.current.value = '';

        fileListRef.current = fileListRef.current.filter((item) => item.file_id !== fileId);
        onUpdateFileList?.([...fileListRef.current]);
    };

    const onRetryUpload = (fileItem: FileInfo) => {
        fileUpload(fileItem);
    };

    useEffect(() => {
        if (fileList.length === 0) {
            fileListRef.current = [];
            fileUploaderRef.current && (fileUploaderRef.current.value = '');
        }
    }, [fileList]);

    return (
        <div className={style.fileUploadWrapper}>
            <div className={style.fileUploader}>
                <input
                    ref={fileUploaderRef}
                    id="fileUploader"
                    type="file"
                    style={{ display: 'none' }}
                    accept={ACCEPTS.join(',')}
                    multiple={!notSupportBatchUpload}
                    onChange={onChangeFile}
                />
                <div className="flex justify-center items-center">
                    <IconUpload className="mr-[6px]" />
                    <span className={style.fileUploadText}>
                        {/* <span className="mr-1">{t('datasetCreation.stepOne.uploader.button')}</span> */}
                        <label className={style.fileBrowse} onClick={selectFiles}>
                            {t('datasetCreation.stepOne.uploader.browse')}
                        </label>
                    </span>
                </div>
                <div className={style.fileSupportTip}>
                    <span>{t('datasetCreation.stepOne.uploader.tip', { supportTypes: showSupportFileTypesName, size: maxFileSizeText })}</span>
                    {parseType === DataSourceType.FAQ && (
                        <span className="pl-2 text-primary-500 cursor-pointer" onClick={onDownloadTemplate}>
                            {t('datasetCreation.stepOne.uploader.downloadTemplate')}
                        </span>
                    )}
                </div>
            </div>
            <div className={classNames('flex flex-col gap-2 pt-4', !fileList.length && 'hidden')}>
                {fileList.map((fileItem) => (
                    <FileCard
                        fileInfo={fileItem}
                        key={fileItem.file_id}
                        progress={fileItem.progress}
                        removeFile={removeFile}
                        onClickFile={() => onPreview(fileItem)}
                        onClickRetry={() => onRetryUpload(fileItem)}
                    />
                ))}
            </div>
        </div>
    );
};

export default FileUploader;
