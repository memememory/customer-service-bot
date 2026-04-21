'use client';
import type { FC } from 'react';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInfiniteScroll } from 'ahooks';
import { useTranslation } from 'react-i18next';
import { Button, Checkbox, Tooltip } from '@arco-design/web-react';
const CheckboxGroup = Checkbox.Group;
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import { useFormattingChangedDispatcher } from '../DebugView/hooks';
import FeaturePanel from '../Features/FeaturePanel';
import Item from './Item';
import DatasetIcon from './datasetIcon.svg';
import { IconPlus, IconCheck } from '@arco-design/web-react/icon';
import { type DatasetInfo } from '@/types/datasets';
import { fetchDatasetList } from '@/services/datasets';
import Loading from '@/app/components/Widget/Loading';
import Badge from '@/app/components/Widget/Badge';
import { useKnowledge } from '@/hooks/useKnowledge';
interface Props {
    datasetList: DatasetInfo[]; // 明确类型为 DatasetInfo 数组
    setDataset: (config: DatasetInfo[]) => void; // 回调函数，用于向父组件传递数据
}

const PAGE_SIZE = 10;
const ConfigDataset: FC<Props> = ({ datasetList, setDataset }) => {
    const router = useRouter();
    const { t } = useTranslation();
    const { formatIndexingTechniqueAndMethod } = useKnowledge();
    const listElemRef = useRef<HTMLDivElement>(null);
    const formattingChangedDispatcher = useFormattingChangedDispatcher();
    const [open, setOpen] = useState(false);
    const [scrollEnabled, setScrollEnabled] = useState(false);

    const openChange = () => {
        setOpen(true);
        setTimeout(() => {
            if (listElemRef.current) {
                setScrollEnabled(true);
            }
        }, 100);
    };
    useEffect(() => {
        if (!open) {
            setScrollEnabled(false);
        }
    }, [open]);
    // 无限滚动获取数据集列表
    const { data, loading, loadingMore, noMore, reload } = useInfiniteScroll(
        (d) => {
            console.log('弹窗打开');
            const offset = d ? d.list.length : 0;
            return fetchDatasetList({
                offset,
                limit: PAGE_SIZE,
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
            });
        },
        {
            target: scrollEnabled && listElemRef.current ? listElemRef : null,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );

    const hasData = data?.list?.length > 0;

    // 检查是否已选中（基于父组件传入的 datasetList，而非本地状态）
    const isSelected = (id: string) => {
        return datasetList.some((item) => item.id === id);
    };

    const toggleSelect = (item: DatasetInfo) => {
        if (isSelected(item.id)) {
            setDataset(datasetList.filter((d) => d.id !== item.id));
        } else {
            setDataset([...datasetList, item]);
        }
        formattingChangedDispatcher();
    };

    // 移除已添加的数据集（同步到父组件）
    const onRemove = (id: string) => {
        setDataset(datasetList.filter((item) => item.id !== id));
        formattingChangedDispatcher();
    };

    const linkDatasets = () => {
        router.push(`/datasets`);
    };

    return (
        <FeaturePanel className="mt-4" headerIcon={<DatasetIcon className="w-4 h-4 fill-gray-550" />} title="知识库" childrenHide={true}>
            <div className="pt-2 pb-2">
                <div className="text-sm leading-normal text-text-secondary">Agent能引用知识库中的内容，更好回复专业领域问题。</div>
            </div>

            {datasetList && datasetList.length > 0 && (
                <div className="flex flex-wrap  mt-2 pb-2">
                    {datasetList.map((item) => (
                        <Item key={item.id} config={item} onRemove={onRemove} />
                    ))}
                </div>
            )}

            <PortalFollower
                open={open}
                onOpenChange={setOpen}
                placement="bottom-start"
                offset={{
                    mainAxis: 4,
                }}
            >
                <PortalFollowerTrigger onClick={openChange}>
                    <Button style={{ background: '#fff' }} className="h-8 rounded-lg hover:bg-gray-75 text-gray-800">
                        <IconPlus className="w-4 h-4 mr-1" />
                        添加
                    </Button>
                </PortalFollowerTrigger>
                <PortalFollowerContent className="z-[20] w-[554px] ">
                    <div className="bg-white border border-[#E5E6EB] rounded-xl p-2">
                        {hasData ? (
                            <div ref={listElemRef} className="max-h-[200px] overflow-x-hidden overflow-y-auto">
                                {data.list.map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-lg cursor-pointer text-text-primary hover:bg-gray-75 py-2 px-3 transition-colors"
                                        onClick={() => toggleSelect(item)}
                                    >
                                        <div className="flex items-center justify-between">
                                            {isSelected(item.id) && (
                                                <IconCheck
                                                    style={{
                                                        width: '16px',
                                                        height: '16px',
                                                        color: '#2563EB',
                                                    }}
                                                    className="shrink-0 mr-2"
                                                />
                                            )}
                                            <div className="truncate flex-1 mr-2" title={item.name}>
                                                {item.name}
                                            </div>
                                            <div className="shrink-0">
                                                {item.provider === 'external' ? (
                                                    <Badge text={t('dataset.externalTag')} className={'bg-gray-150  border-none'}></Badge>
                                                ) : (
                                                    <Badge
                                                        uppercase={false}
                                                        className={'bg-gray-150 border-none'}
                                                        text={formatIndexingTechniqueAndMethod(
                                                            item.indexing_technique,
                                                            item.retrieval_model?.search_method
                                                        )}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-4 text-center text-gray-500 text-sm">暂无数据</div>
                        )}

                        {/* 加载更多提示 */}
                        {loadingMore && <Loading />}

                        <div className="border-t mt-2 pt-2">
                            <div
                                className="flex items-center rounded-lg leading-4 text-text-primary hover:bg-gray-75 py-2 px-3 cursor-pointer"
                                onClick={linkDatasets}
                            >
                                <IconPlus
                                    className="mr-2"
                                    style={{
                                        width: '16px',
                                        height: '16px',
                                    }}
                                />
                                <div>添加知识库</div>
                            </div>
                        </div>
                    </div>
                </PortalFollowerContent>
            </PortalFollower>
        </FeaturePanel>
    );
};

export default React.memo(ConfigDataset);
