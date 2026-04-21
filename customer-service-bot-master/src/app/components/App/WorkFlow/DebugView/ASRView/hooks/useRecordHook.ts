'use client';

import { SocketHub } from '@/utils/socket';
import { SerCodeByOn } from '@/utils/socket/type';
import Recorder from 'js-audio-recorder';
import { getWebsocketProtocol } from '@/utils/env';
import { MutableRefObject, useCallback, useEffect, useRef, useState } from 'react';
import { Message } from '@arco-design/web-react';
import { ASR_CONVERSATION_TYPE } from '../../type';
import { v4 as uuidv4 } from 'uuid';

// 文案
const LOADING_TEXT = 'loading......';

interface VoiceData {
    id: string;
    text: string;
    final: number;
    ended: number;
}

export const useRecordHook = (appDetail: any, socketHub: MutableRefObject<SocketHub>) => {
    const recorder = useRef<any>();

    // 是否正在录音
    const [recording, setRecording] = useState(false);

    // 录音器定时器
    const recordTimer = useRef<any>();

    // 换行标志位
    const finalMsg = useRef('1');

    const conversationId = useRef(undefined);
    const [conversationInfo, setConversationInfo] = useState({ id: '', name: '' });

    // 消息列表
    const [msgList, setMsgList] = useState<{ key: string; role: string; content?: string; header?: any; id: string; final?: number }[]>([]);

    // socket工具实例
    // 回拨功能
    const handleCallbackRecorder = () => {
        handleRecorderStartBusiness();
    };
    const handleRecorderStart = useCallback(() => {
        resetConversationInfo();
        setMsgList([]);
        handleRecorderStartBusiness();
    }, [conversationInfo]);

    const handleRecorderStartBusiness = useCallback(() => {
        // js-audio-recorder 内部 start() 硬编码了 {audio:true}，忽略了外部传入的约束。
        // 因此改为自行调用 getUserMedia，明确传入回声消除约束，再将流注入 Recorder。
        const audioConstraints: MediaStreamConstraints = {
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                channelCount: 1,
                sampleRate: 16000,
            },
        };

        recorder.current = new Recorder({
            sampleBits: 16,
            sampleRate: 16000,
            numChannels: 1,
            compiling: true,
        });

        setRecording(true);
        if (recordTimer.current) {
            clearInterval(recordTimer.current);
        }

        navigator.mediaDevices.getUserMedia(audioConstraints).then(
            async (stream) => {
                // 手动初始化 Recorder 内部的 AudioContext 并接入我们的 stream
                recorder.current.initRecorder();
                const context: AudioContext = recorder.current.context;
                recorder.current.audioInput = context.createMediaStreamSource(stream);
                recorder.current.stream = stream;
                recorder.current.audioInput.connect(recorder.current.analyser);
                recorder.current.analyser.connect(recorder.current.recorder);
                recorder.current.recorder.connect(context.destination);
                recorder.current.isrecording = true;

                // 初始化socket
                await initSocket();
                finalMsg.current = '1';
                recordTimer.current = setInterval(async () => {
                    if (!socketHub.current.checkSocketStatusOpen()) {
                        clearRecorder();
                        socketHub.current.socketEvent.emit(SerCodeByOn.CLOSE);
                        return;
                    }

                    // 防止 recorder 在销毁过程中被访问
                    if (!recorder.current) {
                        return;
                    }

                    // 音频数据处理
                    let newData = recorder.current.getNextData();

                    if (!newData.length) {
                        return;
                    }

                    let byteLength = newData[0].byteLength;
                    let buffer = new ArrayBuffer(newData.length * byteLength);
                    let dataView = new DataView(buffer);

                    // 数据合并
                    for (let i = 0, iLen = newData.length; i < iLen; ++i) {
                        for (let j = 0, jLen = newData[i].byteLength; j < jLen; ++j) {
                            dataView.setInt8(i * byteLength + j, newData[i].getInt8(j));
                        }
                    }

                    socketHub.current.send(dataView.buffer);
                }, 200);
            },
            (error: any) => {
                // 出错了
                Message.error(`Failed to start recorder: ${error}`);
            }
        );
    }, [conversationInfo]);

    const initSocket = useCallback(async () => {
        let wsUrl = '';
        const jwtToken = localStorage.getItem('user_token');
        wsUrl = `${getWebsocketProtocol()}//${location.host}${process.env.NEXT_PUBLIC_API_BASE_URL}/web/voice/chat?jwt=${jwtToken}&authorization=${
            appDetail.access_token
        }&sample_rate=16000&source=console&conversation_id=${conversationInfo.id || ''}&conversation_name=${conversationInfo.name || ''}`;
        // 实例化socket
        await socketHub.current.connect(wsUrl);
    }, [conversationInfo]);

    // 处理事件
    const handleRecorderSocketEvent = useCallback(() => {
        socketHub.current.socketEvent.on(SerCodeByOn.READY, (data) => {
            setConversationInfo({
                id: data.conversation_id,
                name: data.conversation_name,
            });
        });

        socketHub.current.socketEvent.on(SerCodeByOn.CLOSE, (data) => {
            // 成功关闭链接
            // 切换界面状态
            handleCloseSocket();
        });
        socketHub.current.socketEvent.on(SerCodeByOn.ERROR, (errorMsg: string) => {
            // 错误信息展示
            if (errorMsg) {
                Message.error(`Failed to send message: ${errorMsg}`);
            }
            // 结束录音处理
            handleCloseSocket();
        });

        socketHub.current.socketEvent.on(SerCodeByOn.TEXT_ASR, (data) => {
            // 处理消息文本
            handleResVoiceDataTransform(data, ASR_CONVERSATION_TYPE.ASR);
        });

        socketHub.current.socketEvent.on(SerCodeByOn.TEXT_TTS, (data) => {
            console.log('收到TEXT_TTS事件:', data);
            // 处理消息文本
            handleResVoiceDataTransform(data, ASR_CONVERSATION_TYPE.TTS);

            // 由于现在持续录音，不需要恢复录音逻辑
        });

        socketHub.current.socketEvent.on(SerCodeByOn.START_ANSWER, (data) => {
            console.log('收到START_ANSWER事件:', data);
            // 保持持续录音以支持打断功能（后端已有回声检测）
            console.log('TTS开始回复,继续录音以支持打断');

            // 处理消息文本  新建一行
            handleResVoiceDataTransform(
                {
                    id: data.id,
                    final: 1,
                    ended: 0,
                    text: LOADING_TEXT,
                },
                ASR_CONVERSATION_TYPE.TTS
            );
        });
        socketHub.current.socketEvent.on(SerCodeByOn.TEXT_SYS, (data) => {
            // 处理消息文本  新建一行
            handleResVoiceDataTransform(
                {
                    id: data.id,
                    final: 1,
                    ended: 0,
                    text: data.text,
                },
                ASR_CONVERSATION_TYPE.SYS
            );
        });

        socketHub.current.socketEvent.on(SerCodeByOn.CLOSE, (data) => {
            // 成功关闭链接
            handleCloseSocket();
        });
    }, [msgList]);

    // 处理关闭操作
    const handleCloseSocket = useCallback(() => {
        socketHub.current.close();
    }, []);

    // 接收数据处理-==========
    const handleResVoiceDataTransform = useCallback(
        (data: VoiceData, role: ASR_CONVERSATION_TYPE) => {
            // 清除loading文案方法
            const handleClearLoading = () => {
                setMsgList((pre) => {
                    let lastItem = pre[pre.length - 1];
                    let newArr;
                    if (lastItem && lastItem.content === LOADING_TEXT) {
                        // 清空loading...数据
                        newArr = [...pre.slice(0, pre.length - 1)];
                    } else {
                        newArr = [...pre];
                    }

                    newArr.push({
                        key: uuidv4(),
                        id: `${data.id}`,
                        role: role,
                        content: data.text,
                        final: data.final,
                    });
                    return newArr;
                });
            };

            // 空语句的tts需要忽略掉
            if (role === ASR_CONVERSATION_TYPE.TTS && !data.text && data.final === 1) {
            }
            // 上一条信息已完结，而且新数据没有空字符，需要新开一列
            else if (finalMsg.current === '1') {
                //  判断是否有相邻5条信息未完结
                let { ret } = handleFindLast5NoFinal(data);
                // ret为true的msgList在方法内部已处理
                if (!ret) {
                    // 正常新建一条msg
                    //  清除loading文案方法
                    handleClearLoading();
                }
            } else {
                // 普通信息处理
                if (data.text) {
                    //  兼容打断场景，如果上一个消息没有final未结束就有消息返回，代表打断。
                    //  如果返回来的消息跟上一条消息的role不一样， 需要强制新开一行
                    if (msgList[msgList.length - 1] && msgList[msgList.length - 1].role !== role) {
                        // 清空loading
                        if (msgList[msgList.length - 1].content === LOADING_TEXT) {
                            handleClearLoading();
                        }
                        //  判断是否有相邻5条信息未完结
                        let { ret } = handleFindLast5NoFinal(data);
                        // ret为true的msgList在方法内部已处理
                        if (!ret) {
                            // 正常新建一条msg
                            setMsgList((prev) => {
                                return [
                                    ...prev,
                                    {
                                        id: `${data.id}`,
                                        key: uuidv4(),
                                        role: role,
                                        content: data.text,
                                        final: data.final,
                                    },
                                ];
                            });
                        }
                    }
                    // 普通有消息
                    else if (role === ASR_CONVERSATION_TYPE.TTS) {
                        // 如果是TTS类型， 需要判断上一条是否为loading...数据
                        // TTS是拼接
                        setMsgList((prev) => {
                            let lastItem = prev[prev.length - 1];
                            let newItem = {
                                ...lastItem,
                                id: `${data.id}`,
                                content: `${lastItem.content}${data.text}`,
                                final: data.final,
                            };
                            return [...prev.slice(0, prev.length - 1), newItem];
                        });
                    } else if (role === ASR_CONVERSATION_TYPE.ASR) {
                        // ASR是全量替换

                        setMsgList((prev) => {
                            let newItem = {
                                ...prev[prev.length - 1],
                                id: `${data.id}`,
                                content: data.text,
                                final: data.final,
                            };
                            return [...prev.slice(0, prev.length - 1), newItem];
                        });
                    }
                }
            }

            // 设置本段文案是否完结，是否需要换行
            if (data.final === 1) {
                finalMsg.current = '1';
            } else {
                // 归位
                finalMsg.current = '0';
            }

            // 判断转换文案是否全部发送完毕
            if (data.ended === 1) {
                // 关闭链接
                socketHub.current.close();
                // 整理数据: 删除最后一条可能为空的数据
                if (msgList.length > 0 && msgList[msgList.length - 1].content === '') {
                    let newArr = msgList.slice(0, msgList.length - 1);
                    setMsgList(newArr);
                }
            }
        },
        [msgList]
    );

    // version1.0  已不使用
    const handleNoFinalMsg = useCallback(
        (data: VoiceData, role: ASR_CONVERSATION_TYPE) => {
            // 上一条信息是noFinal而且相邻两条类型不一样的场景： 分2种情况处理
            //  1、收到ASR消息后永远放最新一条
            //  2、收到TTS消息后判断倒数第2条是否id是一致的，如果一致则直接操作倒数第2条数据的content进行拼接最新数据
            if (role === ASR_CONVERSATION_TYPE.ASR) {
                // console.log('ASR数据直接新增一条');

                setMsgList((prev) => {
                    return [
                        ...prev,
                        {
                            id: `${data.id}`,
                            key: uuidv4(),
                            role: ASR_CONVERSATION_TYPE.ASR,
                            content: data.text,
                        },
                    ];
                });
            } else if (role === ASR_CONVERSATION_TYPE.TTS) {
                if (msgList[msgList.length - 2] && msgList[msgList.length - 2].id === data.id) {
                    console.log('上一条信息是noFinal-----', data);

                    // console.log('tts数据与倒数第二条id一致, 修改倒数第二条tts数据')
                    setMsgList((prev) => {
                        prev[prev.length - 2].content = `${prev[prev.length - 2].content}${data.text}`;
                        return [...prev];
                    });
                } else {
                    // console.log('新建一条tts数据')
                    setMsgList((prev) => {
                        return [
                            ...prev,
                            {
                                id: `${data.id}`,
                                key: uuidv4(),
                                role: ASR_CONVERSATION_TYPE.TTS,
                                content: data.text,
                            },
                        ];
                    });
                }
            }
        },
        [msgList]
    );

    // 查找最近5条是否没闭合的
    const handleFindLast5NoFinal = useCallback(
        (data: VoiceData) => {
            //  判断是否有相邻5条信息未完结
            let last5Items = msgList.slice(-5);
            // 如果最近的5条有相同的id，而且final没有闭合  代表该条数据未完结，需要进行补充
            let sameIdIndex = last5Items.findIndex((i) => {
                return i.id === data.id && i.final === 0;
            });

            if (sameIdIndex !== -1) {
                setMsgList((prev) => {
                    let temp = [...prev];
                    // 找出对应数据
                    let checkItem = temp[temp.length - 1 - (last5Items.length - 1 - sameIdIndex)];
                    console.log('最近5条有未闭合的数据，查找到的数据', checkItem, '-----------输入的数据data', data);
                    if (checkItem.role === ASR_CONVERSATION_TYPE.TTS) {
                        checkItem.content = `${checkItem.content}${data.text}`;
                    } else if (checkItem.role === ASR_CONVERSATION_TYPE.ASR) {
                        checkItem.content = data.text;
                    }
                    return temp;
                });
                return {
                    ret: true,
                    sameIdIndex: sameIdIndex,
                };
            } else {
                return {
                    ret: false,
                    sameIdIndex: sameIdIndex,
                };
            }
        },
        [msgList]
    );

    // --------------录音播放器相关
    const clearRecorder = useCallback(() => {
        clearInterval(recordTimer.current);
        if (recorder.current) {
            recorder.current.destroy().then(() => {
                recorder.current = null;
            });
        }
    }, []);

    // 初始化操作
    useEffect(() => {
        socketHub.current = new SocketHub();

        return () => {
            // 写在
            socketHub.current && socketHub.current.close();
        };
    }, []);

    // 重置conversationInfo工具方法
    const resetConversationInfo = useCallback(() => {
        // 如果id有值，代表需要清空所有数据
        // 如果id没有值，则如果name有值，代表可以复用临时修改的name值
        setConversationInfo((prev) => {
            return {
                id: '',
                name: prev.id ? '' : prev.name,
            };
        });
    }, [conversationInfo]);

    return {
        socketHub,
        recorder,
        recording,
        conversationId,
        conversationInfo,
        setConversationInfo,
        resetConversationInfo,
        handleCloseSocket,
        handleCallbackRecorder,
        handleRecorderStart,
        recordTimer,
        msgList,
        clearRecorder,
        setMsgList,
        setRecording,
        finalMsg,
        handleRecorderSocketEvent,
    };
};
