import { FC } from 'react';
import { Progress } from '@arco-design/web-react';

import { getFileSize, getFileExt } from '@/utils';
import classNames from '@/utils/classnames';
import type { FileInfo } from '@/types/file';

import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';
import DeleteButton from '@/app/components/Widget/DeleteButton';

import IconFileDoc from '@/assets/icons/fileDoc.svg';
import IconSuccess from '@/assets/icons/success.svg';
import IconRefresh from '@/assets/icons/refresh.svg';

import style from './style.module.css';

type FileCardProps = {
    className?: string;
    fileInfo?: FileInfo;
    progress?: number;
    hideProcess?: boolean;
    onClickFile?: () => void;
    removeFile?: (fileId: string) => void;
    onClickRetry?: () => void;
};

const FileCard: FC<FileCardProps> = ({ className, fileInfo, progress, hideProcess, onClickFile, removeFile, onClickRetry }) => {
    return (
        <div className={classNames(style.fileItem, className)} onClick={onClickFile}>
            <div className="flex">
                <TypeIcon type={getFileExt(fileInfo?.file?.name)} size="md" />
                <div className="grow ml-2">
                    <div className="text-sm leading-6 text-black">{fileInfo?.file?.name || '-'}</div>
                    {progress === -2 && <div className="text-xs text-error">上传失败</div>}
                    {progress === 100 && <div className="text-xs text-gray-550">{getFileSize(fileInfo?.file?.size || 0)}</div>}
                </div>
                <div className="flex items-center gap-3">
                    <DeleteButton onClick={() => removeFile && removeFile(fileInfo?.file_id)} />
                    {progress === 100 && <IconSuccess className={style.fileActionIcon} />}
                    {progress === -2 && <IconRefresh className={style.fileActionIcon} onClick={onClickRetry} />}
                </div>
            </div>
            {!hideProcess && progress > 0 && <Progress percent={progress} width="100%" color="#0E5BFF" />}
            {/* <div className={classNames('flex items-center justify-between', hideProcess && 'hidden')}>
                <div className="grow h-2.5 rounded-2xl bg-gray-200">
                    <p className="w-1/2 h-2.5 rounded-2xl bg-primary-500"></p>
                </div>
                <span className="ml-4 text-sm text-gray-550">50%</span>
            </div> */}
        </div>
    );
};

export default FileCard;
