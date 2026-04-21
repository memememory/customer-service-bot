import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentationMode, IndexTechniqueType } from '@/types/datasets';
import { ParseStatusEnum, FileStatusEnum } from '@/types/file';

export const useKnowledge = () => {
    const { t } = useTranslation();

    const formatIndexingTechnique = useCallback(
        (indexingTechnique: IndexTechniqueType) => {
            return t(`dataset.indexingTechnique.${indexingTechnique}`);
        },
        [t]
    );

    const formatIndexingMethod = useCallback(
        (indexingMethod: string, isEco?: boolean) => {
            if (isEco) return t('dataset.indexingMethod.invertedIndex');

            return t(`dataset.indexingMethod.${indexingMethod}`);
        },
        [t]
    );

    const formatIndexingTechniqueAndMethod = useCallback(
        (indexingTechnique: IndexTechniqueType, indexingMethod: string) => {
            let result = formatIndexingTechnique(indexingTechnique);

            if (indexingMethod) result += ` · ${formatIndexingMethod(indexingMethod, indexingTechnique === IndexTechniqueType.ECONOMY)}`;

            return result;
        },
        [formatIndexingTechnique, formatIndexingMethod]
    );

    const formatRuleMode = useCallback(
        (mode: SegmentationMode) => {
            switch (mode) {
                case SegmentationMode.AUTO:
                    return t('datasetDocuments.embedding.automatic');
                case SegmentationMode.CUSTOM:
                    return t('datasetDocuments.embedding.custom');
                default:
                    return '-';
            }
        },
        [t]
    );

    const formatFileSource = useCallback(
        (source: string) => {
            const fileSourceMap = {
                upload: 'datasetDocuments.metadata.source.upload_file',
            };
            return fileSourceMap[source] ? t(fileSourceMap[source]) : '-';
        },
        [t]
    );

    const formatDocStatusMap = useCallback(
        (record) => {
            const parseStatusMap = {
                [ParseStatusEnum.Prepare]: {
                    status: 'processing',
                    stateDesc: t('datasetDocuments.list.status.queuing'),
                },
                [ParseStatusEnum.Success]: {
                    status: 'success',
                    stateDesc: t('datasetDocuments.list.status.enabled'),
                },
                [ParseStatusEnum.Failed]: {
                    status: 'error',
                    stateDesc: t('datasetDocuments.list.status.error'),
                },
                [ParseStatusEnum.ForceNotProcess]: {
                    status: 'default',
                    stateDesc: t('datasetDocuments.list.status.disabled'),
                },
            };

            const processingStatus = {
                status: 'processing',
                stateDesc: t('datasetDocuments.list.status.indexing'),
            };

            const fileStatusMap = {
                [FileStatusEnum.Enable]: {
                    status: 'success',
                    stateDesc: t('datasetDocuments.list.status.enabled'),
                },
                [FileStatusEnum.Disabled]: {
                    status: 'default',
                    stateDesc: t('datasetDocuments.list.status.disabled'),
                },
            };

            const defaultStatus = {
                status: 'default',
                stateDesc: t('datasetDocuments.list.status.unknown'),
            };

            if (record?.parse_status !== ParseStatusEnum.Success) {
                // 处理解析状态
                if (parseStatusMap[record?.parse_status]) {
                    return parseStatusMap[record.parse_status];
                }
                // 处理所有处理中的状态
                if (
                    [
                        ParseStatusEnum.ParseDocument,
                        ParseStatusEnum.PrepareGenerateVector,
                        ParseStatusEnum.GenerateVector,
                        ParseStatusEnum.PrepareGenerateQaVector,
                        ParseStatusEnum.GenerateQaVector,
                        ParseStatusEnum.PrepareGenerateSimQVector,
                        ParseStatusEnum.GenerateSimQVector,
                    ].includes(record?.parse_status)
                ) {
                    return processingStatus;
                }

                return defaultStatus;
            }

            // 处理文件状态
            return fileStatusMap[record?.file_status] || defaultStatus;
        },
        [t]
    );

    return {
        formatIndexingTechnique,
        formatIndexingMethod,
        formatIndexingTechniqueAndMethod,
        formatRuleMode,
        formatFileSource,
        formatDocStatusMap,
    };
};
