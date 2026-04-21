'use client';
import type { FC } from 'react';
import React, { useState } from 'react';
import { RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { useTranslation } from 'react-i18next';
import { type DatasetInfo, DataSourceType } from '@/types/datasets';
import Book from '../book.svg';
import Badge from '@/app/components/Widget/Badge';
import { useKnowledge } from '@/hooks/useKnowledge';
type IDatasetItemProps = {
    config: DatasetInfo;
    onRemove: (id: string) => void;
};

const DatasetItem: FC<IDatasetItemProps> = ({ config, onRemove }) => {
    const { t } = useTranslation();
    const { formatIndexingTechniqueAndMethod } = useKnowledge();
    return (
        <div className="group relative flex items-center mb-2 last-of-type:mb-0  px-3 py-1 w-full bg-white rounded-lg hover:bg-gray-150">
            <div className="shrink-0 mr-2   ">
                <Book className="w-4 h-4" />
            </div>
            <div className="grow flex-1 text-sm leading-6 font-medium text-text-primary truncate" title={config.name}>
                {config.name}
            </div>
            <div className="flex-shrink-0">
                {config.provider === 'external' ? (
                    <Badge className={'bg-gray-150 border-none'} text={t('dataset.externalTag')}></Badge>
                ) : (
                    <Badge
                        uppercase={false}
                        className={'bg-gray-150 border-none'}
                        text={formatIndexingTechniqueAndMethod(config.indexing_technique, config.retrieval_model?.search_method)}
                    />
                )}
            </div>
            <div className="hidden rounded-lg group-hover:flex items-center justify-end absolute right-0 top-0 bottom-0 pr-2 w-[124px] bg-gradient-to-r from-white/0 to-gray-150 to-80%">
                <div
                    className="group/action flex items-center justify-center w-6 h-6 hover:bg-gray-75 rounded-md cursor-pointer"
                    onClick={() => onRemove(config.id)}
                >
                    <RiDeleteBinLine className="w-4 h-4 text-gray-500 group-hover/action:bg-gray-75" />
                </div>
            </div>
        </div>
    );
};

export default DatasetItem;
