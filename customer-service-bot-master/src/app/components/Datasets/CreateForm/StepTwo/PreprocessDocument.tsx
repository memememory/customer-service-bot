import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMount } from 'ahooks';
import useRequest from '@/hooks/useRequest';
import { getFileExt } from '@/utils';
import { fetchFileSegmentEstimate } from '@/services/file';
import { FileInfo, FileSegmentEstimate } from '@/types/file';
import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';

type FileEstimateInfo = {
    filename: string;
    filenameDesc: string;
    total: number;
    totalSegmentNum: number;
};

const PreprocessDocument = ({ fileList }: { fileList: FileInfo[] }) => {
    const { t } = useTranslation();

    const { runAsync: getFileSegmentEstimate } = useRequest(fetchFileSegmentEstimate);
    const [fileEstimateInfo, setFileEstimateInfo] = useState<FileEstimateInfo | null>(null);
    const [firstFileInfo, setFirstFileInfo] = useState<FileInfo>();

    useEffect(() => {
        (async () => {
            if (fileList.length > 0) {
                const docInfo = fileList[0];
                setFirstFileInfo(docInfo);
                const fileEstimateData = await getFileSegmentEstimate({
                    fileIds: fileList.map((file: FileInfo) => file.file_id),
                });
                const list = fileEstimateData.list || [];
                const total = fileEstimateData.total || 0;
                const restTotal = total - 1;
                const docName = docInfo.ext ? `${docInfo.name}.${docInfo.ext}` : docInfo.name;
                const totalSegmentNum = list.reduce((acc, cur) => acc + cur.segment_num, 0);
                setFileEstimateInfo({
                    filename: docName,
                    filenameDesc:
                        total > 1 ? `${docName} ${t('datasetCreation.stepTwo.other')}${restTotal}${t('datasetCreation.stepTwo.fileUnit')}` : docName,
                    total,
                    totalSegmentNum,
                });
            }
        })();
    }, [fileList]);

    return (
        <div className="flex items-center justify-between p-4 border rounded bg-gray-75">
            <div className="grow">
                <div className="mb-2 text-sm font-medium">{t('datasetCreation.stepTwo.fileSource')}</div>
                <div className="flex items-center">
                    <span className="flex items-center justify-center w-[30px] h-[30px] border rounded border-primary-600/50 bg-white">
                        <TypeIcon type={getFileExt(fileEstimateInfo?.filename)} size="sm" />
                    </span>
                    <span className="ml-2 text-gray-550">{fileEstimateInfo?.filenameDesc}</span>
                </div>
            </div>
            <div className="pl-4 border-l">
                <div className="leading-6 text-neutral-850">{t('datasetCreation.stepTwo.estimateSegment')}</div>
                {/* <div className="leading-6 text-gray-550">{t('datasetCreation.stepTwo.calculating')}</div> */}
                <div className="leading-6 text-gray-550">{fileEstimateInfo?.totalSegmentNum}</div>
            </div>
        </div>
    );
};

export default PreprocessDocument;
