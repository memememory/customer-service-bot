'use client';
import { useRef, useState, useEffect, useMemo, memo, forwardRef, useImperativeHandle } from 'react';
import { IconEmpty } from '@arco-design/web-react/icon';

import { useTranslation } from 'react-i18next';
import { useInfiniteScroll } from 'ahooks';
import { useRouter } from 'next/navigation';
import { searchAppList } from '@/services/app';
import Loading from '@/app/components/Widget/Loading';
import { useAppContext } from '@/context/AppContext';
import AppCard from './AppCard';
import { AppInfo } from '@/types/app';

type AgentListProps = {
    containerRef?: React.RefObject<HTMLDivElement>;
    // tags: string[]
    keyword: string;
};
export type AgentListRef = {
    onCreatedSuccess: (appInfo: AppInfo) => void;
};
const PAGE_SIZE = 20; // 每页加载数量

const AgentList = forwardRef<AgentListRef, AgentListProps>(({ containerRef, keyword }, ref) => {
    const { t } = useTranslation();
    const router = useRouter();
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();

    // 全局初始化状态， useref不影响渲染
    const isInitialLoad = useRef(false);

    function getLoadMoreList(offset: number, limit: number) {
        if (!selectTeamId) {
            return;
        }
        return searchAppList({
            group_id: selectGoupId,
            team_id: selectTeamId,
            offset,
            limit,
            key_word: keyword,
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
            isInitialLoad.current = true;
        } else {
            reload();
        }
    }, [selectTeamId, reload, keyword]);
    // 复制agent
    const onCreatedSuccess = (appInfo: AppInfo) => {
        mutate((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                list: [appInfo, ...prev.list],
            };
        });
        // 跳转
        if (appInfo.mode === 'chat') {
            router.push(`/appold/config?appId=${appInfo.id}`);
        } else {
            router.push(`/app/workFlow?appId=${appInfo.id}`);
        }
    };
    useImperativeHandle(ref, () => ({
        onCreatedSuccess,
    }));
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
        <>
            {data?.list.length > 0 && (
                <div className="grow grid content-start gap-4 px-5 pt-2 pb-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {data?.list.map((item) => (
                        <AppCard key={item.id} appInfo={item} onDelete={onDeleteApp} onUpdate={onUpdateList} onCopyApp={onCreatedSuccess} />
                    ))}
                </div>
            )}
            {data?.list.length < 1 && (
                <div className="h-full flex flex-col pt-20 items-center">
                    <IconEmpty className="w-12 h-12 text-gray-400" />
                    <span className="text-xl text-gray-400">暂无数据</span>
                </div>
            )}
        </>
    );
});

AgentList.displayName = 'AgentList';

export default memo(AgentList);
