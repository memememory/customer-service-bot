'use client';

import { useRef, useState, useEffect, useMemo, memo } from 'react';
import { useInfiniteScroll } from 'ahooks';
import { debounce } from 'lodash-es';
import useRequest from '@/hooks/useRequest';
import { fetchDatasetList } from '@/services/datasets';
import Loading from '@/app/components/Widget/Loading';
import useLayoutContext from '@/app/components/CommonLayout';

import CreateCard from './CreateCard';
import DatasetCard from './DatasetCard';
import { DatasetInfo } from '@/types/datasets';
import { useAppContext } from '@/context/AppContext';

type DatasetListProps = {
    containerRef?: React.RefObject<HTMLDivElement>;
    // tags: string[]
    // keywords: string
};

const PAGE_SIZE = 20; // 每页加载数量

const DatasetList = ({ containerRef }: DatasetListProps) => {
    const { runAsync: loadDatasetList } = useRequest(fetchDatasetList);

    // const { layoutContentRef } = useLayoutContext();
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();
    const [datasetList, setDatasetList] = useState([]);
    const [pageNo, setPageNo] = useState(1);

    const anchorRef = useRef<HTMLAnchorElement>(null);
    // 全局初始化状态， useref不影响渲染
    const isInitialLoad = useRef(false)

    const getDatasetList = async (params) => {
        const res = await loadDatasetList(params);
        const list = datasetList.concat(res.list || []);
        setDatasetList(list);
    };

    function getLoadMoreList(offset: number, limit: number) {
        // const start = (page - 1) * pageSize;
        // const end = page * pageSize;
        // const list = resultData.slice(start, end);
        if (!selectTeamId) {
            return;
        }
        return fetchDatasetList({
            // page,
            // page_size: pageSize,
            group_id: selectGoupId,
            team_id: selectTeamId,
            offset,
            limit,
        });
    }

    const { data, loading, loadingMore, noMore, reload, mutate } = useInfiniteScroll(
        (d) => {
            // const page = d ? Math.ceil(d.list.length / PAGE_SIZE) + 1 : 1;
            const offset = d ? d.list.length : 0;
            return getLoadMoreList(offset, PAGE_SIZE);
        },
        {
            target: containerRef,
            isNoMore: (d) => d && d.list.length >= d.total,
        }
    );
    useEffect(() => {
        if (!isInitialLoad.current) {
            isInitialLoad.current = true
        }else {
            reload();
        }
    }, [selectTeamId, reload]);

    const onDeleteDataset = async (id: string) => {
        const list = data.list.filter((item) => item.id !== id);
        mutate({ ...data, list });
    };

    const onUpdateList = (dataset: DatasetInfo) => {
        const list = data.list.map((item) => (item.id === dataset.id ? dataset : item));
        mutate({ ...data, list });
    };

    // useEffect(() => {
    //     const onScroll = debounce(async () => {
    //         console.log('----------onScroll----------')
    //         if (!loadingMore && !noMore) {
    //             const { scrollTop, clientHeight } = layoutContentRef.current!
    //             const anchorOffset = anchorRef.current!.offsetTop
    //             if (anchorOffset - scrollTop - clientHeight < 100) {
    //                 // setPageNo(pageNo + 1);
    //                 loadMore();
    //             }
    //         }
    //     }, 50)
    //     layoutContentRef.current?.addEventListener('scroll', onScroll);
    //     return () => layoutContentRef.current?.removeEventListener('scroll', onScroll)
    // }, []);

    // useEffect(() => {
    //     (async () => {
    //         if (!loading) {
    //             await getDatasetList({
    //                 page: pageNo,
    //                 page_size: PAGE_SIZE,
    //             });
    //         }
    //     })();
    // }, [pageNo])

    if (loading) {
        return (
            <div className="fixed top-0 left-0 bottom-0 right-0 w-screen h-screen flex justify-center items-center">
                <Loading />
            </div>
        );
    }

    return (
        <div className="grow grid content-start gap-4 px-5 pt-2 pb-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            <CreateCard ref={anchorRef} />
            {data?.list.map((dataset) => (
                <DatasetCard key={dataset.id} dataset={dataset} onDelete={onDeleteDataset} onUpdate={onUpdateList} />
            ))}
        </div>
    );
};

export default memo(DatasetList);
