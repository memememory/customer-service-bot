'use client'

import { createContext, useContext } from 'use-context-selector';
import { useEventEmitter } from 'ahooks';
import type { EventEmitter } from 'ahooks/lib/useEventEmitter';

const EventEmitterContext = createContext<{ eventEmitter: EventEmitter<string | {event:string, data:any}> | null }>({
    eventEmitter: null,
})

export const useEventEmitterContextContext = () => useContext(EventEmitterContext)

type EventEmitterContextProviderProps = {
    children: React.ReactNode
}
export const EventEmitterContextProvider = ({
    children,
}: EventEmitterContextProviderProps) => {
    const eventEmitter = useEventEmitter<string| {event:string, data:any}>();

    return (
        <EventEmitterContext.Provider value={{ eventEmitter }}>
            {children}
        </EventEmitterContext.Provider>
    )
}

export default EventEmitterContext

// 事件注册
export enum EVENT_TYPE  {
    DEBUGGER_VIEW_ASR_RUNNING = 'DEBUGGER_VIEW_ASR_RUNNING'
}

