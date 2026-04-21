import type { FC } from 'react';
import { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { useInfiniteScroll } from 'ahooks';
import { fetchDocImgQasList, createDocImgQas } from '@/services/datasets';
import IconArrowLeft from '@/assets/icons/arrowLeft.svg';
import { IconPlus } from '@arco-design/web-react/icon';
import { useEventEmitterContextContext } from '@/context/EventEmitter';

import { RELOAD_SIDEBAR_EVENT_EMITTER } from '@/app/components/Datasets/ImageText/constants';

import classNames from '@/utils/classnames';

type SideBarProps = {
    className?: string;
    datasetId: string;
    elementId: string;
    onKeyChange?: (id: string) => void;
};

export type SideBarRefType = {
    reload: () => void;
};

const PAGE_SIZE = 20; // 每页加载数量

const SideBar: FC<SideBarProps> = ({ className, datasetId, elementId, onKeyChange }) => {
    const { t } = useTranslation();
    const router = useRouter();

    const containerRef = useRef<HTMLDivElement>(null);

    const getLoadMoreList = async (offset: number, limit: number) => {
        return fetchDocImgQasList({
            kb_id: datasetId,
            offset,
            limit,
        });
    };

    const { data, loadingMore, noMore, reload, mutate } = useInfiniteScroll(
        (d) => {
            const offset = d ? d.list.length : 0;
            return getLoadMoreList(offset, PAGE_SIZE);
        },
        {
            target: containerRef,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );

    const { eventEmitter } = useEventEmitterContextContext();
    eventEmitter?.useSubscription((v: any) => {
        if (v?.type === RELOAD_SIDEBAR_EVENT_EMITTER) reload();
    });

    const [selectedKey, setSelectedKey] = useState<string>('');

    useEffect(() => {
        setSelectedKey(elementId);
    }, [elementId]);

    const onClickMenuItem = (id: string) => {
        setSelectedKey(id);
        onKeyChange && onKeyChange(id);
    };

    const onClickAddFile = async () => {
        const params = {
            datasetId: datasetId,
            question: '',
            answer: '',
        };
        const res = await createDocImgQas(params);
        await reload();
        onClickMenuItem(res.doc_img_qa.id);
    };

    const onGoBack = () => {
        router.push(`/datasets/documents?datasetId=${datasetId}&tab=1`);
    };

    return (
        <div className={classNames(className, 'flex flex-col py-6 w-[280px]')}>
            <div
                className="px-6 h-6 flex items-center mb-2 hover:border-gray-300 hover:shadow-gray-150 cursor-pointer transition-all duration-300"
                onClick={onGoBack}
            >
                <IconArrowLeft className="w-5 h-5 mr-2 ml-4" />
                <span className="text-[16px] font-semibold">Back</span>
            </div>
            <div className="flex-1 px-6 overflow-y-auto" ref={containerRef}>
                <ul>
                    {data?.list.map((option) => (
                        <li
                            key={option.id}
                            onClick={() => onClickMenuItem(option.id)}
                            className={classNames(
                                'w-full px-4 flex flex-col justify-center text-sm rounded-[8px] hover:bg-gray-75 h-[60px] cursor-pointer',
                                selectedKey === option.id && 'bg-gray-75 shadow-xs'
                            )}
                        >
                            <div className="font-medium font-semibold text-neutral-850 truncate">{option.question}</div>
                            <div className="flex justify-between">
                                <span className="flex-1 truncate text-[#00000080]">{option.answer}</span>
                                <span>{option.created_time}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="px-6">
                <div
                    className="flex items-center justify-center w-full h-[36px] rounded-md bg-gray-75 border border-gray-200 cursor-pointer"
                    onClick={onClickAddFile}
                >
                    <IconPlus />
                    <span className="ml-2">{t('datasetDocuments.list.addImageText')}</span>
                </div>
            </div>
        </div>
    );
};

export default SideBar;
