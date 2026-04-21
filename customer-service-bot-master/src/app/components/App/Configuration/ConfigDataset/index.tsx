'use client';

import type { FC } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useFormattingChangedDispatcher } from '../DebugView/hooks';
import FeaturePanel from '../Features/FeaturePanel';
import DatasetItem from './DatasetItem';
import RecallConfigModal from './RecallConfigModal';
import OperationBtn from '../common/OperationBtn';
import IconText from '@/assets/icons/iconText.svg';

import { type DatasetInfo } from '@/types/datasets';

const ConfigDataset: FC = () => {
    const { t } = useTranslation();
    const { mode, datasetList, setDatasetList, modelConfig, setModelConfig, showSelectDataset, isAgent } = useDebugConfigContext();
    const hasData = datasetList.length > 0;

    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const onRemove = (id: string) => {
        setDatasetList(datasetList.filter((item) => item.id !== id));
        formattingChangedDispatcher();
    };

    const handleSave = (newDataset: DatasetInfo) => {
        const index = datasetList.findIndex((item) => item.id === newDataset.id);

        const newDatasets = [...datasetList.slice(0, index), newDataset, ...datasetList.slice(index + 1)];
        setDatasetList(newDatasets);
        formattingChangedDispatcher();
    };

    return (
        <FeaturePanel
            className="mt-4"
            headerIcon={<IconText className="w-4 h-4 fill-gray-550" />}
            title={t('appDebug.feature.dataSet.title')}
            headerRight={
                <div className="flex items-center gap-1">
                    {/* {!isAgent && <RecallConfigModal disabled={!hasData} selectedDatasets={datasetList} />} */}
                    <OperationBtn type="add" onClick={showSelectDataset} />
                </div>
            }
            noBodySpacing
        >
            {datasetList.length > 0 ? (
                <div className="flex flex-wrap mt-1  pb-3 justify-between">
                    {datasetList.map((item) => (
                        <DatasetItem key={item.id} config={item} onRemove={onRemove} onSave={handleSave} />
                    ))}
                </div>
            ) : (
                <div className="mt-1 pb-3">
                    <div className="pt-2 pb-1 text-xs text-gray-500">{t('appDebug.feature.dataSet.noData')}</div>
                </div>
            )}
        </FeaturePanel>
    );
};

export default React.memo(ConfigDataset);
