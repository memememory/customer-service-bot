'use client';

import { useState, useEffect, useCallback } from 'react';
import { createContext, useContext, useContextSelector } from 'use-context-selector';

import Loading from '@/app/components/Widget/Loading';

import useRequest from '@/hooks/useRequest';
import { fetchUserInfo } from '@/services/user';

import type { FC } from 'react';
import type { UserInfo } from '@/types/common';

export type AppContextValue = {
    userInfo: UserInfo;
    theme: 'light' | 'dark';
    selectGoupId: string;
    selectTeamId: string;
    mutateUserInfo: VoidFunction;
    setSelectGoupId: React.Dispatch<React.SetStateAction<string>>;
    setSelectTeamId: React.Dispatch<React.SetStateAction<string>>;
};

const AppContext = createContext<AppContextValue>({
    userInfo: {
        id: '',
        name: '',
        email: '',
        avatar: '',
        is_super_admin: false,
        status: 'active',
        permissions: {},
        group_infos: {},
        team_infos: {},
    },
    theme: 'light',
    selectGoupId: '',
    selectTeamId: '',
    mutateUserInfo: () => {},
    setSelectGoupId: () => {},
    setSelectTeamId: () => {},
});

export function useSelector<T>(selector: (value: AppContextValue) => T): T {
    return useContextSelector(AppContext, selector);
}

export type AppContextProviderProps = {
    children: React.ReactNode;
};

export const AppContextProvider: FC<AppContextProviderProps> = ({ children }) => {
    const { mutate: mutateUserInfo, runAsync:runFetchUserInfo } = useRequest(fetchUserInfo, {
        manual: true,
    });
    const [userInfo, setUserInfo] = useState(undefined)
    const [selectGoupId, setSelectGoupId] = useState('');
    const [selectTeamId, setSelectTeamId] = useState('');

    const theme = 'light';
    console.log('---------------AppContextProvider------------------');
    const getUserInfo = useCallback(async ()=>{
        try {
            let data = await runFetchUserInfo()
            setUserInfo(data.user_info || {})
            // 判断groupId是否重置
            let historyGroupId = localStorage.getItem('group_id');

            //
            let groupsIds = Object.keys(data.user_info.group_infos)
            if(!groupsIds.includes(historyGroupId))  {
                // 清空旧group_id和team_id，, 并临时设置第一个配置的id
                localStorage.setItem('group_id',groupsIds[0])
                localStorage.setItem('team_id','')
            }
        } catch (err) {
            console.error('[AppContext - getUserInfo] error:', err);
            // 获取用户信息失败，不阻塞渲染，request.ts 会处理跳转
        }
    },[runFetchUserInfo])
    useEffect(() => {
        getUserInfo()
    }, [])

    if (!userInfo) return <Loading />;

    return (
        <AppContext.Provider value={{ userInfo, theme, selectGoupId, selectTeamId, mutateUserInfo, setSelectGoupId, setSelectTeamId }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);

export default AppContext;
