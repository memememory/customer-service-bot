import { memo, useRef, useState, useEffect, useCallback } from 'react';
import EmptyView from './EmptyView';
import { Button, Message, Spin } from '@arco-design/web-react';
import { useRecordHook } from './hooks/useRecordHook';
import { RUN_TYPE } from '../type';
import { SerCodeByOn } from '@/utils/socket/type';
import { Bubble, type BubbleProps } from '@ant-design/x';
import './style.css';
import { SocketHub } from '@/utils/socket';
import { useAudioPlayerWorkHook } from './hooks/useAudioPlayerWorkHook';
import { IconDelete, IconPhone, IconPlus } from '@arco-design/web-react/icon';
import { useTranslation } from 'react-i18next';
import ConversationName from '../ConversationName';
import { deleteConversation } from '@/services/debug';
import LogsDetailView from './LogsDetailView';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { EVENT_TYPE, useEventEmitterContextContext } from '@/context/EventEmitter';

const rolesAsObject: Record<string, Partial<Omit<BubbleProps, 'roles'>>> = {
    TTS: {
        placement: 'start',
        typing: { step: 5, interval: 20 },
        style: {
            maxWidth: '600px',
        },
        classNames: { content: 'content-bg-tts' },
    },
    SYS: {
        placement: 'start',
        style: {
            maxWidth: '600px',
        },
        classNames: { content: 'content-bg-sys' },
    },
    ASR: {
        placement: 'end',
        classNames: { content: 'content-bg-asr' },
    },
};

type ASRViewProps = {
    appDetail: any;
    bubbleListStyle?: React.CSSProperties;
};

const ASRView = ({ appDetail, bubbleListStyle }: ASRViewProps) => {
    const { t } = useTranslation();
    const { eventEmitter } = useEventEmitterContextContext();

    // socket工具实例
    const socketHub = useRef<SocketHub>();
    const {
        conversationId,
        conversationInfo,
        setConversationInfo,
        handleRecorderStart,
        handleCallbackRecorder,
        handleRecorderSocketEvent,
        recording,
        setRecording,
        clearRecorder,
        msgList,
        setMsgList,
    } = useRecordHook(appDetail, socketHub);
    // const { runType, setRunType, handleAudioSocketEvent, handleAudioPlayStart, handleAudioPlayEnded} = useAudioPlayerWorkHook(socketHub)
    const { runType, setRunType, handleAudioSocketEvent, handleAudioPlayStart, handleAudioPlayEnded } = useAudioPlayer({}, socketHub);
    const [showLogsView, setShowLogsView] = useState(false);

    // 聊天组件ref
    const listRef = useRef();
    // 全局级别loading
    const [debugPageLoading, setDebugPageLoading] = useState(false);

    // ConversationName子组件实例引用
    const conversationNameRef = useRef<any>(null);
    const handleNewConversation = () => {
        // 清空当前页的状态
        clearCurrentPageStatus();

        // 清空会话ID
        setConversationInfo({
            id: '',
            name: '',
        });
        // 清空列表
        setMsgList([]);

        // 清空会话名称
        if (conversationNameRef.current) {
            conversationNameRef.current.resetSelectOptions();
        }
    };

    // 开始录音
    const handleStartVoice = async () => {
        if (recording) {
            console.log('正在录音中');
            return;
        }
        // 点击开始录音，如果是新对话，需要清空消息
        setRunType(RUN_TYPE.RUNNING);
        try {
            // 确保音频上下文处于活跃状态
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContext) {
                // 创建临时音频上下文来激活音频系统
                const tempCtx = new AudioContext();
                await tempCtx.resume();
                tempCtx.close();
            }
            // 先启动音频播放准备
            handleAudioPlayStart();
            // 然后开始录音
            handleRecorderStart();
        } catch (error) {
            console.error('启动录音失败:', error);
        }
    };

    const handleCallbackStart = async () => {
        if (recording) {
            console.log('正在录音中');
            return;
        }
        setRunType(RUN_TYPE.RUNNING);
        try {
            // 确保音频上下文处于活跃状态
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContext) {
                // 创建临时音频上下文来激活音频系统
                const tempCtx = new AudioContext();
                await tempCtx.resume();
                tempCtx.close();
            }
            // 先启动音频播放准备
            handleAudioPlayStart();
            // 然后开始录音
            handleCallbackRecorder();
        } catch (error) {
            console.error('启动录音失败:', error);
        }
    };

    // 结束录音
    const handleCloseVoice = () => {
        clearCurrentPageStatus();
    };

    const clearCurrentPageStatus = () => {
        // 结束socket
        socketHub.current.sendClose();
        // 重置按钮状态runType
        setRunType(RUN_TYPE.STOP);
        // 重置录音状态
        setRecording(false);

        // 清空录音组件
        clearRecorder();

        // 关闭播放器
        handleAudioPlayEnded();

        // 隐藏历史日志功能
        setShowLogsView(false);
        setMsgList((prev) => {
            let arr = prev.map((i) => {
                return {
                    ...i,
                    final: 1,
                };
            });
            return arr;
        });
    };

    const handleDelConversation = async () => {
        if (!conversationInfo.id) {
            Message.info(t('Please create a conversation first.'));
        } else {
            try {
                setDebugPageLoading(true);
                await deleteConversation(conversationInfo.id);
                Message.success(t('common.api.success'));

                // 新建会话
                handleNewConversation();
            } catch (error) {
            } finally {
                setDebugPageLoading(false);
            }
        }
    };
    // 初始化操作
    useEffect(() => {
        socketHub.current = new SocketHub();
        return () => {
            // 写在
            socketHub.current && socketHub.current.close();
        };
    }, []);

    const handleConversationNameChange = (data: { id: string; name: string }, isHistory: boolean = false) => {
        setConversationInfo({
            id: data.id,
            name: data.name,
        });
        // data.id没有值，代表暂时更新conversation_name信息
        // data.id有值 而且 isHistory为true 代表选择历史记录，触发会话记录功能
        if (data.id && isHistory) {
            setShowLogsView(true);
        }
    };

    // 监听socket相关的事件，如清空页面状态
    useEffect(() => {
        if (socketHub) {
            handleRecorderSocketEvent();
            handleAudioSocketEvent();
            socketHub.current.socketEvent.on(SerCodeByOn.CLOSE, (data) => {
                // 成功关闭链接
                clearCurrentPageStatus();
            });
            socketHub.current.socketEvent.on(SerCodeByOn.ERROR, (data) => {
                clearCurrentPageStatus();
            });
        }

        return () => {
            socketHub.current && socketHub.current.clearEventFunction();
        };
    }, [socketHub, handleRecorderSocketEvent, handleAudioSocketEvent]);

    // 监听会话信息conversationId变化， 去更新子组件渲染会话信息
    useEffect(() => {
        if (conversationNameRef.current) {
            conversationNameRef.current.changeSelectValue(conversationInfo.id, conversationInfo.name);
        }
    }, [conversationInfo]);

    useEffect(() => {
        eventEmitter.emit({
            event: EVENT_TYPE.DEBUGGER_VIEW_ASR_RUNNING,
            data: { value: runType === RUN_TYPE.RUNNING },
        });
    }, [runType]);
    return (
        <Spin className="debugger-wrapper w-full h-full" loading={debugPageLoading} tip="loading...">
            <div className="w-full pt-4 h-full flex flex-col">
                <div className="flex w-full h-[32px] justify-between items-center">
                    <div>
                        <ConversationName ref={conversationNameRef} onSelectChange={handleConversationNameChange} runType={runType} />
                    </div>
                    <div>
                        <Button
                            className={'!text-[#4E5969] w-8 h-8 mr-1'}
                            onClick={handleNewConversation}
                            disabled={runType !== RUN_TYPE.STOP}
                            shape="circle"
                            size="small"
                            type="text"
                            icon={<IconPlus />}
                        ></Button>
                        <Button
                            className={'!text-[#4E5969] w-8 h-8'}
                            onClick={handleDelConversation}
                            disabled={runType !== RUN_TYPE.STOP}
                            shape="circle"
                            size="small"
                            type="text"
                            icon={<IconDelete />}
                        ></Button>
                    </div>
                </div>
                {showLogsView && (
                    <LogsDetailView conversationId={conversationInfo.id} conversationName={conversationInfo.name} bubbleListStyle={bubbleListStyle} />
                )}
                <div className="flex-1 h-full">
                    {!showLogsView && (
                        <>
                            <div className="content-wrap h-full">
                                {msgList.length == 0 && <EmptyView />}
                                {msgList.length > 0 && (
                                    <Bubble.List ref={listRef} style={bubbleListStyle} autoScroll={true} roles={rolesAsObject} items={msgList} />
                                )}
                            </div>
                        </>
                    )}
                </div>
                {!showLogsView && (
                    <div className="h-12 flex justify-center items-center">
                        {runType === RUN_TYPE.STOP && !conversationInfo.id && (
                            <Button className={'w-full rounded-xl'} onClick={handleStartVoice} size="large" type="primary">
                                Test
                            </Button>
                        )}
                        {runType === RUN_TYPE.RUNNING && (
                            <Button
                                className={'w-full rounded-xl'}
                                onClick={handleCloseVoice}
                                size="large"
                                type="outline"
                                status="danger"
                                icon={<IconPhone />}
                            >
                                结束通话
                            </Button>
                        )}
                        {runType === RUN_TYPE.STOP && conversationInfo.id && (
                            <Button className={'w-full rounded-xl'} onClick={handleCallbackStart} size="large" type="primary" icon={<IconPhone />}>
                                回拨
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </Spin>
    );
};

export default memo(ASRView);
