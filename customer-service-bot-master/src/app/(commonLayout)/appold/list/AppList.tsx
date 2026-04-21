'use client';

import { useRef, useState, useEffect, useMemo, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useInfiniteScroll } from 'ahooks';
import { debounce } from 'lodash-es';
import { useRouter } from 'next/navigation';
import useRequest from '@/hooks/useRequest';
import { fetchAppList } from '@/services/app';
import Loading from '@/app/components/Widget/Loading';
import useLayoutContext from '@/app/components/CommonLayout';
import ContentHeader from '@/app/components/CommonLayout/ContentHeader';
import FilterWidget from './FilterWidget';
import { useAppContext } from '@/context/AppContext';
import CreateAppCard from './CreateAppCard';
import AppCard from './AppCard';
import { AppInfo } from '@/types/app';
import { group } from 'console';

type DatasetListProps = {
    containerRef?: React.RefObject<HTMLDivElement>;
    // tags: string[]
    // keywords: string
};

const PAGE_SIZE = 20; // 每页加载数量

const DatasetList = ({ containerRef }: DatasetListProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();

    const listPageRef = useRef<HTMLDivElement>(null);
    const { layoutContentRef } = useLayoutContext();

    const [datasetList, setDatasetList] = useState([]);
    const [pageNo, setPageNo] = useState(1);
    // 全局初始化状态， useref不影响渲染
    const isInitialLoad = useRef(false)

    function getLoadMoreList(offset: number, limit: number) {
        if (!selectTeamId) {
            return;
        }
        return fetchAppList({
            group_id: selectGoupId,
            team_id: selectTeamId,
            offset,
            limit,
        });
    }

    const { data, loading, loadingMore, noMore, reload, mutate } = useInfiniteScroll(
        (d) => {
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

    const onCreatedSuccess = (appInfo: AppInfo) => {
        mutate((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                list: [appInfo, ...prev.list],
            };
        });
        // 跳转
        router.push(`/app/config?appId=${appInfo.id}`);
    };

    const onDeleteApp = async (id: string) => {
        const list = data?.list.filter((item) => item.id !== id);
        mutate({ ...data, list });
    };

    const onUpdateList = (appInfo: AppInfo) => {
        const list = data?.list.map((item) => (item.id === appInfo.id ? appInfo : item));
        mutate({ ...data, list });
    };

    if (loading) {
        return (
            <div className="fixed top-0 left-0 bottom-0 right-0 w-screen h-screen flex justify-center items-center">
                <Loading />
            </div>
        );
    }

    return (
        <div className="grow grid content-start gap-4 px-5 pt-2 pb-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            <CreateAppCard onSuccess={onCreatedSuccess} />
            {data?.list.map((item) => (
                <AppCard key={item.id} appInfo={item} onDelete={onDeleteApp} onUpdate={onUpdateList} onCopyApp={onCreatedSuccess} />
            ))}
        </div>
    );
};

export default memo(DatasetList);
