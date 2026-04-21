import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Progress, Popconfirm, Spin } from '@arco-design/web-react';

import { getFileSize } from '@/utils';
import classNames from '@/utils/classnames';
import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';
import type { ParseDocumentStatusInfo } from '@/types/file';

import DeleteButton from '@/app/components/Widget/DeleteButton';

import IconSuccess from '@/assets/icons/success.svg';

type FileSourceItemProps = {
    className?: string;
    fileInfo?: ParseDocumentStatusInfo;
    progress?: number;
    removeFile?: (fileId: string) => void;
};

const IconFailed = () => (
    <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="18817" width="16" height="16">
        <path
            d="M512 0C226.742857 0 0 226.742857 0 512s226.742857 512 512 512 512-226.742857 512-512-226.742857-512-512-512z m0 877.714286c-43.885714 0-73.142857-29.257143-73.142857-73.142857s29.257143-73.142857 73.142857-73.142858 73.142857 29.257143 73.142857 73.142858-29.257143 73.142857-73.142857 73.142857z m73.142857-636.342857l-14.628571 365.714285c-7.314286 29.257143-29.257143 51.2-58.514286 51.2s-51.2-21.942857-58.514286-51.2l-14.628571-365.714285c-7.314286-43.885714 21.942857-80.457143 58.514286-87.771429H512c43.885714 0 73.142857 29.257143 73.142857 73.142857v14.628572z"
            fill="#FA5252"
            p-id="18818"
        ></path>
    </svg>
);

const FileSourceItem: FC<FileSourceItemProps> = ({ fileInfo, progress, removeFile }) => {
    const { t } = useTranslation();
    const filename = fileInfo?.name && fileInfo?.ext ? `${fileInfo?.name}.${fileInfo?.ext}` : '-';
    return (
        <div className={classNames('relative h-[42px] border rounded-lg bg-white')}>
            <div
                className={classNames(
                    'absolute top-0 left-0 w-0 h-full rounded-lg bg-[#d1fadf] transition-all ease-linear duration-300 z-10',
                    progress === 1 && 'w-full'
                )}
            ></div>
            <div className="absolute z-20 inset-0 h-full px-4 py-2 rounded-lg flex">
                <TypeIcon type={fileInfo?.ext} size="md" />
                <div className="grow ml-2">
                    <div className="text-sm leading-6 text-black">{filename}</div>
                    {/* {progress === -1 && <div className="text-xs text-error">{t('datasetCreation.stepThree.processFailed')}</div>}
                    {progress === 1 && <div className="text-xs text-gray-550">{getFileSize(fileInfo?.size || 0)}</div>} */}
                </div>
                <div className="flex items-center gap-2">
                    <Popconfirm
                        focusLock
                        position="left"
                        title={t('datasetDocuments.list.delete.title')}
                        content={t('datasetDocuments.list.delete.content')}
                        okButtonProps={{ status: 'danger' }}
                        onOk={() => removeFile && removeFile(fileInfo?.file_id)}
                    >
                        <DeleteButton />
                    </Popconfirm>
                    {progress === 1 ? <IconSuccess className="w-4 h-4" /> : <Spin loading={true} size={16} />}
                    {progress === -1 && <IconFailed />}
                </div>
            </div>
        </div>
    );
};

export default FileSourceItem;
