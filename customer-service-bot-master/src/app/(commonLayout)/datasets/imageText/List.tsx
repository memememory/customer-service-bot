'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useInfiniteScroll } from 'ahooks';
import { fetchDocImgQasList } from '@/services/datasets';

import { Empty } from '@arco-design/web-react';
import ContentSpace from '@/app/components/CommonLayout/ContentSpace';
import SectionCard from '@/app/components/Datasets/Detail/SectionCard';
import { DocumentSectionInfo } from '@/types/datasets';

const PAGE_SIZE = 20; // 每页加载数量

const ImageTextList = ({ containerRef }: { containerRef: React.RefObject<HTMLDivElement> }) => {
    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');

    const [pageNo, setPageNo] = useState(1);
    const [pageSize, setPageSize] = useState(20);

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

    if (!data?.list.length) return <Empty />;

    return (
        <ContentSpace>
            {data?.list.map((item, index) => (
                <SectionCard
                    key={item.id}
                    sectionInfo={item}
                    index={index}
                    onDelete={onDeleteSection}
                    onUpdateStatus={onUpdateStatus}
                    onAddSuccess={onAddSuccess}
                    onUpdateSuccess={onUpdateSuccess}
                />
            ))}
        </ContentSpace>
    );
};

export default ImageTextList;
