import { FC, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Input, Message } from '@arco-design/web-react';
import IconPen from '@/assets/icons/pen.svg';

import EmbeddingProcess from './EmbeddingProcess';

import type { FileInfo } from '@/types/file';
import { updateDataset } from '@/services/datasets';
import { DatasetInfoResponse, IndexTechniqueType, DataSourceType } from '@/types/datasets';
import { useKnowledge } from '@/hooks/useKnowledge';

import style from '../../style.module.css';

type StepThreeProps = {
    className?: string;
    datasetId?: string;
    fileList: FileInfo[];
    indexTechniqueType: IndexTechniqueType;
    creationInfoCache?: DatasetInfoResponse;
    dataSourceType: DataSourceType;
};

const StepThree: FC<StepThreeProps> = ({ className, datasetId, fileList, indexTechniqueType, creationInfoCache: dataset, dataSourceType }) => {
    const { t } = useTranslation();

    const router = useRouter();

    const [datasetName, setDatasetName] = useState('');
    const [isRename, setIsRename] = useState(false);
    const { process_rules: processRules } = dataset || {};

    const { formatRuleMode } = useKnowledge();

    const onNavToDocuments = () => {
        const id = datasetId || dataset.id;
        if (dataSourceType === DataSourceType.IMAGE_TEXT) {
            router.push(`/datasets/documents?datasetId=${id}&tab=1`);
        } else {
            router.push(`/datasets/documents?datasetId=${id}`);
        }
    };

    const onChangeDatasetName = (val: string) => {
        setDatasetName(val);
    };

    const updateDatasetName = () => {
        if (datasetName) {
            updateDataset({
                id: dataset.id,
                name: datasetName,
            }).then(() => {
                Message.success(t('common.api.actionSuccess'));
            });
            setIsRename(false);
        }
    };

    useEffect(() => {
        if (dataset) {
            setDatasetName(dataset.name);
        }
    }, [dataset]);

    return (
        <div className={className}>
            <div className={style.stepContent}>
                <h2 className={style.stepContentHeader}>{t('datasetCreation.stepThree.creationTitle')}</h2>
                <div className="px-6 py-4 mb-6 rounded bg-gray-75">
                    <div className="flex items-center">
                        {isRename && (
                            <Input value={datasetName} onChange={onChangeDatasetName} onBlur={updateDatasetName} onPressEnter={updateDatasetName} />
                        )}
                        {!isRename && (
                            <>
                                <span className="text-base not-italic font-semibold">{datasetName}</span>
                                <IconPen className="ml-2 cursor-pointer" onClick={() => setIsRename(true)} />
                            </>
                        )}
                    </div>
                    <div className="mt-[6px] text-xs text-gray-550 leading-6">{dataset?.description}</div>
                    {dataSourceType !== DataSourceType.IMAGE_TEXT && (
                        <EmbeddingProcess datasetId={datasetId} fileList={fileList} indexTechniqueType={indexTechniqueType} />
                    )}
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex items-center text-sm">
                    <div className="text-gray-550 pr-6">{t('datasetDocuments.embedding.mode')}</div>
                    <div className="text-neutral-850 font-medium">{formatRuleMode(processRules?.mode)}</div>
                </div>
                <div className="flex items-center text-sm">
                    <div className="text-gray-550 pr-6">{t('datasetDocuments.embedding.segmentLength')}</div>
                    <div className="text-neutral-850 font-medium">{processRules?.segmentation?.max_tokens}</div>
                </div>
                <div className="flex items-center text-sm">
                    <div className="text-gray-550 pr-6">{t('datasetDocuments.embedding.segmentOverlap')}</div>
                    <div className="text-neutral-850 font-medium">{processRules?.segmentation?.chunk_overlap}</div>
                </div>
            </div>
            <div className="pt-6">
                <Button className={style.stepActionBtn} type="primary" onClick={onNavToDocuments}>
                    {t('datasetCreation.stepThree.navTo')}
                </Button>
            </div>
        </div>
    );
};

export default StepThree;
