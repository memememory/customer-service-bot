'use client';

import { useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useInfiniteScroll } from 'ahooks';
import useRequest from '@/hooks/useRequest';
import { fetchDocElementList } from '@/services/datasets';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';

import ContentSpace from '@/app/components/CommonLayout/ContentSpace';
import SectionCard from '@/app/components/Datasets/Detail/SectionCard';
import { DocumentSectionInfo } from '@/types/datasets';

const PAGE_SIZE = 20; // 每页加载数量

const SectionList = ({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) => {
    const searchParams = useSearchParams();
    const fileId = searchParams.get('fileId');

    const [pageNo, setPageNo] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    const getLoadMoreList = async (offset: number, limit: number) => {
        return fetchDocElementList({
            file_id: fileId,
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

    const onDeleteSection = async (id: string) => {
        // 将index删除，并将其之后的order_id重新排序
        const list = data.list.filter((item) => item.id !== id);
        const newList = list.map((item, index) => ({ ...item, order_id: index }));
        mutate({ ...data, list: newList });
    };

    const onUpdateStatus = (id: string, status: number) => {
        // 更新状态
        const list = data.list.map((item) => (item.id === id ? { ...item, status } : item));
        mutate({ ...data, list });
    };

    const onAddSuccess = (createInfo: DocumentSectionInfo) => {
        const list = [...data.list];
        list.splice(createInfo.order_id, 0, createInfo);
        list.forEach((item, index) => {
            item.order_id = index;
        });
        mutate({ ...data, list });
    };

    const onUpdateSuccess = (updateInfo: DocumentSectionInfo) => {
        const list = data.list.map((item) => (item.id === updateInfo.id ? updateInfo : item));
        mutate({ ...data, list });
    };

    return (
        <ContentSpace>
            {data?.list.map((item) => (
                <SectionCard
                    key={item.id}
                    sectionInfo={item}
                    onDelete={onDeleteSection}
                    onUpdateStatus={onUpdateStatus}
                    onAddSuccess={onAddSuccess}
                    onUpdateSuccess={onUpdateSuccess}
                />
            ))}
        </ContentSpace>
    );
};

export default SectionList;
