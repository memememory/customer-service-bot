'use client';

import type { FC } from 'react';
import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useInfiniteScroll } from 'ahooks';
import { useSearchParams } from 'next/navigation';
import ImagePreview from './ImagePreview';

import { fetchImageList } from '@/services/datasets';

import ImageUpload from './ImageUpload';
import classNames from '@/utils/classnames';

import './style.css';

const PAGE_SIZE = 10; // 每页加载数量

type ImageContainerProps = {
    className?: string;
    doc_img_qa_id: string;
    onImageSelect?: (src: string) => void;
};

const ImageContainer: FC<ImageContainerProps> = ({ className, doc_img_qa_id, onImageSelect }) => {
    const { t } = useTranslation();
    const searchParams = useSearchParams();
    const elementId = searchParams.get('elementId');

    const thisContainerRef = useRef<HTMLDivElement>(null);
    const allContainerRef = useRef<HTMLDivElement>(null);
    // 全局初始化状态， useref不影响渲染
    const isInitialLoad = useRef(false)

    const getLoadMoreList = async (offset: number, limit: number, is_exclude: boolean = false) => {
        return fetchImageList({
            doc_img_qa_id: doc_img_qa_id,
            offset,
            limit,
            is_exclude,
        });
    };
    const { data, reload } = useInfiniteScroll(
        (d) => {
            const offset = d ? d.list.length : 0;
            return getLoadMoreList(offset, PAGE_SIZE);
        },
        {
            target: thisContainerRef,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );

    // Infinite scroll for allContainerRef
    const { data: allData, reload: reloadAll } = useInfiniteScroll(
        (d) => {
            const offset = d ? d.list.length : 0;
            return getLoadMoreList(offset, PAGE_SIZE, true); // is_exclude: true
        },
        {
            target: allContainerRef,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );

    const onUploadSuccess = () => {
        reload();
        reloadAll();
    };

    useEffect(() => {
        if (!isInitialLoad.current) {
            isInitialLoad.current = true
        }else {
            if (elementId) {
                reload(); // 参数变化时重新加载数据
                reloadAll();
            }
        }
        
    }, [elementId, reload, reloadAll]);

    console.log(data);

    return (
        <div className={classNames(className, 'p-6 w-[318px] flex flex-col gap-4 h-full')}>
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="h-[32px] text-gray-550 font-semibold">{t('datasetImageText.detail.preview.source.this')}</div>
                <ImagePreview
                    className="flex-1 overflow-x-hidden"
                    containerRef={thisContainerRef}
                    images={data?.list}
                    onImageSelect={onImageSelect}
                ></ImagePreview>
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="h-[32px] text-gray-550 font-semibold">{t('datasetImageText.detail.preview.source.all')}</div>
                <ImagePreview
                    className="flex-1 overflow-x-hidden"
                    containerRef={allContainerRef}
                    images={allData?.list}
                    onImageSelect={onImageSelect}
                ></ImagePreview>
            </div>
            <div className="h-[36px]">
                <ImageUpload doc_img_qa_id={doc_img_qa_id} onSuccess={onUploadSuccess}></ImageUpload>
            </div>
        </div>
    );
};

export default ImageContainer;
