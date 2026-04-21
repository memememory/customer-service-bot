import { FC, useEffect, useState } from 'react';

import useRequest from '@/hooks/useRequest';
import { fetchParseDocumentsInfo, deleteFile } from '@/services/file';

import FileSourceItem from './FileSourceItem';

import type { FileInfo } from '@/types/file';
import type { ParseDocumentStatusInfo } from '@/types/file';
import { IndexTechniqueType } from '@/types/datasets';

type EmbeddingProcessProps = {
    datasetId: string;
    fileList: FileInfo[];
    indexTechniqueType?: IndexTechniqueType;
};

const EmbeddingProcess: FC<EmbeddingProcessProps> = ({ datasetId, fileList, indexTechniqueType }) => {
    const [parseStatusInfos, setParseStatusInfos] = useState<ParseDocumentStatusInfo[]>([]);

    const {
        data: parseStatusRes,
        runAsync: queryParseDocumentsInfo,
        cancel,
    } = useRequest(fetchParseDocumentsInfo, {
        pollingInterval: 2500,
        pollingWhenHidden: false,
    });

    const stopQueryStatus = () => {
        cancel();
    };

    const updateQueryStatus = (infos: ParseDocumentStatusInfo[]) => {
        setParseStatusInfos(infos);
        const isCompleted = infos.every((item) => ['completed', 'success', 'failed', 'paused'].includes(item.stage));
        if (isCompleted) {
            stopQueryStatus();
        }
    };

    const startQueryStatus = async () => {
        try {
            const fileIds = fileList.map((item) => item.file_id);
            const res = await queryParseDocumentsInfo({ fileIds });
            updateQueryStatus(res.infos);
        } catch (err) {
            console.error('[EmbeddingProcess - startQueryStatus] err:', err);
        }
    };

    useEffect(() => {
        if (parseStatusRes) updateQueryStatus(parseStatusRes.infos);
    }, [parseStatusRes]);

    useEffect(() => {
        startQueryStatus();

        return () => {
            stopQueryStatus();
        };
    }, []);

    const removeFile = async (fileId: string) => {
        await deleteFile(fileId);
        const { infos } = parseStatusRes;
        const newInfos = infos.filter((info) => info.file_id !== fileId);
        updateQueryStatus(newInfos);
    };

    return (
        <div className="pt-4 space-y-2">
            {parseStatusInfos.map((fileStatusInfo) => (
                <FileSourceItem key={fileStatusInfo.file_id} fileInfo={fileStatusInfo} removeFile={removeFile} progress={fileStatusInfo.processed} />
            ))}
        </div>
    );
};

export default EmbeddingProcess;
