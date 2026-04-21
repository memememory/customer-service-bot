'use client';
import type { FC } from 'react';
import React, { useRef, useState } from 'react';
import { useGetState, useInfiniteScroll } from 'ahooks';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import produce from 'immer';
// import TypeIcon from '../type-icon'
import style from './style.module.css';
import classNames from '@/utils/classnames';
import ModalBox from '@/app/components/Widget/Modal';
import type { DatasetInfo } from '@/types/datasets';
import { Button } from '@arco-design/web-react';
import { fetchDatasetList } from '@/services/datasets';
import { useKnowledge } from '@/hooks/useKnowledge';
import Loading from '@/app/components/Widget/Loading';
import Badge from '@/app/components/Widget/Badge';
import IconFolder from '@/assets/icons/folder.svg';
import { useAppContext } from '@/context/AppContext';

const PAGE_SIZE = 10;

export type ISelectDataSetProps = {
    visible: boolean;
    onClose: () => void;
    selectedIds: string[];
    onSelect: (dataSet: DatasetInfo[]) => void;
};

const SelectDataSet: FC<ISelectDataSetProps> = ({ visible, onClose, selectedIds, onSelect }) => {
    const { t } = useTranslation();
    const { formatIndexingTechniqueAndMethod } = useKnowledge();
    const { selectGoupId, selectTeamId } = useAppContext();
    const [selected, setSelected] = useState<DatasetInfo[]>(selectedIds.map((id) => ({ id } as any)));

    // const [datasetList, setDatasetList] = useState<DatasetInfo[] | null>(null);
    // const hasNoData = !datasetList || datasetList?.length === 0
    const canSelectMulti = true;

    const listElemRef = useRef<HTMLDivElement>(null);

    const { data, loading, loadingMore, noMore, reload, mutate } = useInfiniteScroll(
        (d) => {
            const offset = d ? d.list.length : 0;
            return fetchDatasetList({
                offset,
                limit: PAGE_SIZE,
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
            });
        },
        {
            target: listElemRef,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );
    const hasData = data?.list?.length > 0;
    const hasNoData = !hasData;

    const toggleSelect = (dataSet: DatasetInfo) => {
        const isSelected = selected.some((item) => item.id === dataSet.id);
        if (isSelected) {
            setSelected(selected.filter((item) => item.id !== dataSet.id));
        } else {
            if (canSelectMulti) {
                setSelected([...selected, dataSet]);
            } else {
                setSelected([dataSet]);
            }
        }
    };

    const handleSelect = () => {
        onSelect(selected);
    };

    return (
        <ModalBox
            alignCenter={false}
            visible={visible}
            onCancel={onClose}
            className="w-[400px]"
            title={t('appDebug.feature.dataSet.selectTitle')}
            footer={null}
        >
            {loading && (
                <div className="w-full h-[200px]">
                    <Loading />
                </div>
            )}

            {noMore && hasNoData && (
                <div
                    className="flex items-center justify-center mt-6 rounded space-x-1  h-[128px] text-sm border"
                    style={{
                        background: 'rgba(0, 0, 0, 0.02)',
                        borderColor: 'rgba(0, 0, 0, 0.02',
                    }}
                >
                    <span className="text-gray-500">{t('appDebug.feature.dataSet.noDataSet')}</span>
                    <Link href="/datasets/create" className="font-normal text-primary-600">
                        {t('appDebug.feature.dataSet.toCreate')}
                    </Link>
                </div>
            )}
            {hasData && (
                <div ref={listElemRef} className="mt-5 space-y-1 max-h-[286px] overflow-x-hidden overflow-y-auto">
                    {data.list.map((item) => (
                        <div
                            key={item.id}
                            className={classNames(
                                style.item,
                                selected.some((i) => i.id === item.id) && style.selected,
                                'flex justify-between items-center h-10 px-2 rounded bg-white border border-gray-200  cursor-pointer'
                                // !item.embedding_available && style.disabled
                            )}
                            title={item.name}
                            onClick={() => {
                                // if (!item.embedding_available) return;
                                toggleSelect(item);
                            }}
                        >
                            <div className="mr-1 flex items-center">
                                <div
                                    className={classNames(
                                        'mr-2'
                                        // !item.embedding_available && 'opacity-50'
                                    )}
                                >
                                    <IconFolder className="w-4 h-4" />
                                </div>
                                <div
                                    className={classNames(
                                        'max-w-[200px] text-[13px] font-medium text-gray-800 overflow-hidden text-ellipsis whitespace-nowrap'
                                        // !item.embedding_available && 'opacity-50 !max-w-[120px]'
                                    )}
                                >
                                    {item.name}
                                </div>
                                {/* {!item.embedding_available && (
                                <span className='ml-1 shrink-0 px-1 border border-gray-200 rounded-md text-gray-500 text-xs font-normal leading-[18px]'>{t('dataset.unavailable')}</span>
                            )} */}
                            </div>
                            {item.indexing_technique && (
                                <Badge text={formatIndexingTechniqueAndMethod(item.indexing_technique, item.retrieval_model.search_method)} />
                            )}
                            {item.provider === 'external' && <Badge text={t('dataset.externalTag')} />}
                        </div>
                    ))}
                    {loadingMore && (
                        <div className="flex items-center justify-center mt-2">
                            <Loading />
                        </div>
                    )}
                    {!loadingMore && noMore && (
                        <div className="flex items-center justify-center mt-2">
                            <span className="py-2 text-sm text-gray-400">{t('common.api.noMore')}</span>
                        </div>
                    )}
                </div>
            )}
            {hasData && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm  font-medium text-gray-700">
                        {selected.length > 0 && `${selected.length} ${t('appDebug.feature.dataSet.selected')}`}
                    </div>
                    <div className="flex space-x-2">
                        <Button className="h-8 w-16 rounded-lg" onClick={onClose}>
                            {t('common.operation.cancel')}
                        </Button>
                        <Button className="h-8 w-16 ml-3 rounded-lg" type="primary" onClick={handleSelect} disabled={hasNoData}>
                            {t('common.operation.add')}
                        </Button>
                    </div>
                </div>
            )}
        </ModalBox>
    );
};

export default React.memo(SelectDataSet);
