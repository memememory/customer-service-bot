import { create } from 'zustand';
import type { AppInfo, AppSSO } from '@/types/app';
import type { IChatItem } from '@/app/components/Chat/ChatBox/type';
import { devtools } from 'zustand/middleware';

type State = {
    appDetail?: AppInfo & Partial<AppSSO>
    appSidebarExpand: string
    currentLogItem?: IChatItem
    currentLogModalActiveTab: string
    showPromptLogModal: boolean
    showAgentLogModal: boolean
    showMessageLogModal: boolean
}

type Action = {
    setAppDetail: (appDetail?: AppInfo & Partial<AppSSO>) => void
    setAppSiderbarExpand: (state: string) => void
    setCurrentLogItem: (item?: IChatItem) => void
    setCurrentLogModalActiveTab: (tab: string) => void
    setShowPromptLogModal: (showPromptLogModal: boolean) => void
    setShowAgentLogModal: (showAgentLogModal: boolean) => void
    setShowMessageLogModal: (showMessageLogModal: boolean) => void
}

export const useAppStore = create<State & Action>()(devtools(set => ({
    appDetail: undefined,
    setAppDetail: appDetail => set(() => ({ appDetail })),
    appSidebarExpand: '',
    setAppSiderbarExpand: appSidebarExpand => set(() => ({ appSidebarExpand })),
    currentLogItem: undefined,
    currentLogModalActiveTab: 'DETAIL',
    setCurrentLogItem: currentLogItem => set(() => ({ currentLogItem })),
    setCurrentLogModalActiveTab: currentLogModalActiveTab => set(() => ({ currentLogModalActiveTab })),
    showPromptLogModal: false,
    setShowPromptLogModal: showPromptLogModal => set(() => ({ showPromptLogModal })),
    showAgentLogModal: false,
    setShowAgentLogModal: showAgentLogModal => set(() => ({ showAgentLogModal })),
    showMessageLogModal: false,
    setShowMessageLogModal: showMessageLogModal => set(() => {
        if (showMessageLogModal) {
            return { showMessageLogModal }
        }
        else {
            return {
                showMessageLogModal,
                currentLogModalActiveTab: 'DETAIL',
            }
        }
    }),
}),{
    enabled: process.env.NODE_ENV !== 'development',
    name: 'App Store'
}))


