import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { logsDetails } from '@/services/app';
import { Button, Select, Slider, Spin } from '@arco-design/web-react';
import { Bubble, type BubbleProps } from '@ant-design/x';
import './style.css';
import { CommonListResponse } from '@/types/common';
import MockVoice from '@/assets/images/mock-voice.png';
import Image from 'next/image';
import Back5s from '@/assets/images/back-5s.png';
import Fast5s from '@/assets/images/fast-5s.png';
import { IconCaretRight, IconDownload, IconPause } from '@arco-design/web-react/icon';
import classNames from '@/utils/classnames';
import { downloadAudio } from '@/services/file';
import { ROLE_TYPE, LogData } from './type';
import { useMsgLocationHook } from './hooks/useMsgLocationHook';
import { useAudioPlayerHook } from './hooks/useAudioPlayerHook';
import { v4 as uuidv4 } from 'uuid';
import type { RolesType } from '@ant-design/x/es/bubble/BubbleList';

type LogsDetailViewProps = {
    conversationId: string;
    conversationName: string;
    bubbleListStyle?: React.CSSProperties;
};

const LogsDetailView = ({ conversationId, conversationName, bubbleListStyle }: LogsDetailViewProps) => {
    const {
        audioPlayerRef,
        progressValue,
        setProgressValue,
        currentTime,
        setCurrentTime,
        isPlaying,
        setIsPlaying,
        audioDuration,
        setAudioDuration,
        audioPause,
        audioPlay,
        progressChange,
        changeAudioPlayerProgress,
        progressAfterChange,
        audioUrl,
        setAudioUrl,
        clearAudio,
        canFastForward,
        canRewind,
        audioDataDict,
        setAudioDataDict,
        onPlay,
        onPause,
        onEnded,
        rewind,
        fastForward,
        loadingAudio,
        setLoadingAudio,
        updateCurrentTime,
        getDuration,
        formattedCurrentTime,
        formattedDuration,
    } = useAudioPlayerHook();

    // 聊天组件配置
    const rolesAsObject: RolesType = (bubbleData: any, index: number) => {
        switch (bubbleData.role) {
            case 'assistant':
                return {
                    placement: 'start',
                    typing: { step: 5, interval: 20 },
                    style: {
                        maxWidth: '600px',
                    },
                    classNames: { content: 'content-bg-tts' },
                    messageRender: (content) => {
                        return (
                            <div className="inner-div" onClick={() => handleMsgItemClick(index)}>
                                {content}
                            </div>
                        );
                    },
                };
            case 'system':
                return {
                    placement: 'start',
                    style: {
                        maxWidth: '600px',
                    },
                    classNames: { content: 'content-bg-sys' },
                };

            case 'user':
                return {
                    placement: 'end',
                    classNames: { content: 'content-bg-asr' },
                    messageRender: (content) => {
                        return (
                            <div className="inner-div" onClick={() => handleMsgItemClick(index)}>
                                {content}
                            </div>
                        );
                    },
                };
        }
    };

    const listRef = useRef(null);
    const [listLoading, setListLoading] = useState(false);
    // 通话id数组
    const [callIds, setCallIds] = useState([]);
    // 消息列表
    const [msgList, setMsgList] = useState([]);
    // 当前选择的通话id
    const [currentCallId, setCurrentCallId] = useState('');

    // 定位功能相关hook
    const { timesArray, transformTimesArray, locationMsgByTime } = useMsgLocationHook();
    // conversationId 有更新  拉取数据
    // 初始化功能
    const init = useCallback(async () => {
        try {
            // 清空音频缓存
            setAudioDataDict({});
            setListLoading(true);
            let data = await logsDetails({
                conversation_id: conversationId,
                offset: 0,
                limit: 9999,
            });
            let tempData = data as CommonListResponse & { audio_list: { call_id: string }[] };
            let audioList = tempData.audio_list.map((i, index) => {
                return {
                    label: `通话记录${index + 1}`,
                    value: i.call_id,
                };
            });
            if (audioList.length > 0) {
                setCallIds(audioList);
                setCurrentCallId(audioList[0].value);
            }
            let msgsArr = [];
            tempData.list.forEach((item: LogData) => {
                if (item.content) {
                    msgsArr.push(handleTransformData(item));
                }
            });
            setMsgList(msgsArr);
            transformTimesArray(msgsArr);
        } catch (error) {
        } finally {
            setListLoading(false);
        }
    }, [conversationId, msgList, callIds, currentCallId]);

    // 单条消息的数据转换处理
    const handleTransformData = (data: LogData) => {
        return {
            id: data.id,
            key: uuidv4(),
            role: data.role,
            content: data.content,
            footer: data.role !== ROLE_TYPE.SYS && (
                <div className="text-[#93A3BC]">{formatterTgDuration(Math.floor(data.call_start_time / 1000 || 0))}</div>
            ), // 时间处理
            extradata: {
                start_time: data.call_start_time,
            },
        };
    };

    // 通话id切换处理
    const handleCallIdChange = useCallback(
        (val) => {
            setCurrentCallId(val);
        },
        [currentCallId]
    );

    // 聊天消息点击处理
    const handleMsgItemClick = useCallback(
        (index) => {
            let key = msgList[index].key;
            let msg = timesArray[callIds.findIndex((i) => currentCallId == i.value)].find((i) => i.id === key);
            if (msg && Number.isFinite(msg.start_time)) {
                changeAudioPlayerProgress({ type: 'currentTimeValue', value: (Number(msg.start_time) / 1000).toFixed(2) });
                setTimeout(() => {
                    audioPlay();
                });
            }
        },
        [msgList, currentTime, timesArray, progressValue, changeAudioPlayerProgress]
    );

    // 提供于控件单按钮调用
    const playAudio = () => {
        isPlaying ? audioPause() : audioPlay();
    };

    // 格式化时间
    const formatterTgDuration = (totalSeconds) => {
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    // 下载音频功能
    const downloadAudioFile = useCallback(async () => {
        try {
            // 清空播放器状态
            clearAudio();
            setLoadingAudio(true);

            // 判断是否有缓存音频
            if (audioDataDict[currentCallId]) {
                setAudioUrl(audioDataDict[currentCallId]); // 创建可播放的 URL
            } else {
                let res: any = await downloadAudio(currentCallId);
                const blob = new Blob([res], { type: 'audio/mpeg' });
                let audioData = URL.createObjectURL(blob);
                setAudioUrl(audioData); // 创建可播放的 URL
                // 缓存音频功能
                setAudioDataDict((prev) => {
                    return {
                        ...prev,
                        [currentCallId]: audioData,
                    };
                });
            }

            audioPlayerRef.current.load(); // 重新加载音频
        } catch (error) {
        } finally {
            setLoadingAudio(false);
        }
    }, [currentCallId, audioUrl, audioDataDict]);

    const [downloadAudioFileBtnLoading, setDownloadAudioFileBtnLoading] = useState(false);
    // 下载按钮处理
    const handleDownloadAudioFileBtn = useCallback(async () => {
        try {
            setDownloadAudioFileBtnLoading(true);
            let res: any = await downloadAudio(currentCallId);
            const blob = new Blob([res], { type: 'audio/mpeg' });
            let url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${conversationName}-${callIds.find((i) => currentCallId == i.value).label}`; // 设置文件名
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
        } finally {
            setDownloadAudioFileBtnLoading(false);
        }
    }, [currentCallId, audioUrl]);
    useEffect(() => {
        if (currentCallId) {
            downloadAudioFile();
        } else {
            // 清空播放器状态
            clearAudio();
        }
    }, [currentCallId]);

    // 拖拽播放进度处理
    const handleProgressAfterChange = useCallback(
        (val) => {
            let tempCurrentTime = progressAfterChange(val);
            // 更新定位
            let key = locationMsgByTime(
                tempCurrentTime * 1000,
                callIds.findIndex((i) => currentCallId == i.value)
            );
            listRef.current && listRef.current?.scrollTo({ key: key, block: 'nearest' });
        },
        [progressAfterChange, progressValue, currentTime, callIds, currentCallId]
    );

    // 页面初始化流程
    useEffect(() => {
        init();
    }, [conversationId]);

    return (
        <Spin className="w-full h-full" loading={listLoading} tip="loading...">
            <div className="flex flex-col items-center justify-center w-full h-full">
                <div className="w-full flex-1">
                    {msgList.length > 0 && (
                        <Bubble.List ref={listRef} style={bubbleListStyle} autoScroll={true} roles={rolesAsObject} items={msgList} />
                    )}
                </div>
                <div className="w-full h-[116px] pt-2">
                    <Select onChange={handleCallIdChange} placeholder={`请选择通话记录`} value={currentCallId} className={'w-32'}>
                        {Array.isArray(callIds) &&
                            callIds.map((option: { label: string; value: string }) => (
                                <Select.Option key={option.value} value={option.value}>
                                    {option.label}
                                </Select.Option>
                            ))}
                    </Select>
                    <div className="mt-1">
                        <Image src={MockVoice} alt="logo" width={581} height={24} priority={true} />
                        <div className="progress-container">
                            <Slider
                                value={progressValue}
                                tooltipVisible={false}
                                onChange={progressChange}
                                onAfterChange={handleProgressAfterChange}
                                disabled={!(audioDuration > 0)}
                            />
                            <span className="progress-time">
                                {formattedCurrentTime} / {formattedDuration}
                            </span>
                            <Button
                                className={classNames('!w-[20px] !h-[20px] ml-3 download-btn')}
                                type="text"
                                shape="circle"
                                size="mini"
                                onClick={handleDownloadAudioFileBtn}
                                loading={downloadAudioFileBtnLoading}
                                icon={<IconDownload className="w-[18px] h-[18px]" />}
                            />
                        </div>
                        <div className="ft-btn-wrap">
                            <Button
                                className={classNames('!w-[18px] !h-[18px] mr-3')}
                                type="text"
                                shape="circle"
                                size="mini"
                                onClick={rewind}
                                icon={<Image className="" src={Back5s} alt="logo" width={16} height={16} priority={true} />}
                                disabled={!canRewind || loadingAudio}
                            />
                            {!isPlaying && (
                                <Button
                                    className={'w-[20px] h-[20px]'}
                                    type="primary"
                                    shape="circle"
                                    size="mini"
                                    onClick={playAudio}
                                    icon={<IconCaretRight />}
                                    loading={loadingAudio}
                                />
                            )}
                            {isPlaying && (
                                <Button
                                    className={classNames('w-[20px] h-[20px]')}
                                    type="primary"
                                    shape="circle"
                                    size="mini"
                                    onClick={playAudio}
                                    icon={<IconPause />}
                                    loading={loadingAudio}
                                />
                            )}
                            <Button
                                className={classNames('!w-[18px] !h-[18px] ml-3')}
                                type="text"
                                shape="circle"
                                size="mini"
                                onClick={fastForward}
                                icon={<Image className="" src={Fast5s} alt="logo" width={16} height={16} priority={true} />}
                                disabled={!canFastForward || loadingAudio}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <audio
                ref={audioPlayerRef}
                src={audioUrl}
                onPlay={onPlay}
                onPause={onPause}
                onEnded={onEnded}
                onTimeUpdate={updateCurrentTime}
                onLoadedMetadata={getDuration}
            ></audio>
        </Spin>
    );
};

export default memo(LogsDetailView);
