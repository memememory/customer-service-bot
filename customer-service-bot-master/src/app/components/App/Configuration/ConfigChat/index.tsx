'use client';

import type { FC } from 'react';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Switch, Message, InputNumber } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import FeaturePanel from '../Features/FeaturePanel';
import Item from './Item';
import ItemSwitch from './ItemSwitch';
import ItemScript from './ItemScript';
import ChatIcon from './chatIcon.svg';
import { VoiceChatConfig } from '@/types/debug';
import './index.css';
interface Props {
    chatConfig: VoiceChatConfig;
    setChatConfig: (config: Partial<VoiceChatConfig>) => void;
}

const ConfigDataset: FC<Props> = ({ chatConfig, setChatConfig }) => {
    const [localData, setLocalData] = useState<VoiceChatConfig>(chatConfig);

    const updateLocalDataAndNotify = useCallback(
        (newData: Partial<VoiceChatConfig>) => {
            setLocalData((prev) => {
                return { ...prev, ...newData };
            });

            setTimeout(() => {
                setChatConfig({ ...localData, ...newData });
            }, 0);
        },
        [localData, setChatConfig]
    );
    const tabList = [
        { key: 'open', label: '开场白' },
        { key: 'close', label: '结束语' },
    ];
    const [activeKey, setActiveKey] = useState(tabList[0].key);

    // 处理开场白/结束语脚本变化
    const handleScriptChange = (content) => {
        if (activeKey === 'open') {
            updateLocalDataAndNotify({
                open_words: {
                    enabled: content.enabled,
                    say_words: content.words,
                    wait_time_since_connected: localData.open_words.wait_time_since_connected,
                },
            });
        } else {
            updateLocalDataAndNotify({
                farewell: {
                    enabled: content.enabled,
                    texts: content.words,
                },
            });
        }
    };

    // 开场白等待时间变化
    const handleOpenWaitTimesChange = (time: number) => {
        if (time === null || time === undefined || isNaN(time)) {
            updateLocalDataAndNotify({
                open_words: {
                    ...localData.open_words,
                    wait_time_since_connected: null,
                },
            });
            return;
        }

        const formattedTime = Math.round(time * 100) / 100;
        if (formattedTime < 0 || formattedTime > 99) {
            Message.warning('请输入0-99之间的数值');
            return;
        }
        updateLocalDataAndNotify({
            open_words: {
                ...localData.open_words,
                wait_time_since_connected: time * 1000,
            },
        });
    };

    // 无回应最大追问次数变化
    const handleSilenceMaxAskTimesChange = (times: number) => {
        if (times === null || times === undefined) {
            return;
        }

        updateLocalDataAndNotify({
            silence_ask: {
                ...localData.silence_ask,
                max_ask_times: times,
            },
        });
    };

    // 无回应等待时间变化
    const handleSilenceAskWaitTimeChange = (waitTime: number) => {
        if (waitTime === null || waitTime === undefined) {
            return;
        }
        updateLocalDataAndNotify({
            silence_ask: {
                ...localData.silence_ask,
                wait_time_since_last_words: waitTime * 1000,
            },
        });
    };

    // 语气承接最大间隔时间变化
    const handleTemaxGapTimeChange = (time: number) => {
        updateLocalDataAndNotify({
            gap_words: {
                ...localData.gap_words,
                max_gap_time: time * 1000,
            },
        });
    };

    // 打断开关变化
    const handleInterruptChange = (type: 'farewell_interrupt' | 'open_words_interrupt' | 'other_interrupt', value: boolean) => {
        const newData = {
            ...localData.interrupt,
            [type]: value,
        };
        updateLocalDataAndNotify({ interrupt: newData });
    };

    // 超时挂断时间变化
    const handleMaxMinutesChange = (time: number) => {
        updateLocalDataAndNotify({ conversation_max_minutes: time });
    };

    return (
        <FeaturePanel className="mt-4" headerIcon={<ChatIcon className="w-4 h-4 fill-gray-550" />} title={'对话设置'} childrenHide={true}>
            <div className="pt-2 pb-2">
                <div className="text-sm leading-[22px] text-text-secondary">设置对话中特殊场景的处理规则。</div>
            </div>
            <Item title={'开场结束话术'} className="px-4 py-3 border-b">
                <div className="flex h-8 items-center text-sm leading-[22px] text-text-primary mt-2">
                    {tabList.map((tab, index) => (
                        <div
                            key={tab.key}
                            className={`cursor-pointer transition-all ${activeKey === tab.key ? 'tabs tabsActive ' : 'tabs'}`}
                            style={{ marginRight: index < tabList.length - 1 ? '16px' : 0 }}
                            onClick={() => setActiveKey(tab.key)}
                        >
                            {tab.label}
                        </div>
                    ))}
                </div>
                <div>
                    {activeKey === 'open' ? (
                        <ItemScript activeKey={activeKey} value={localData.open_words} onChange={handleScriptChange}>
                            <div className="text-sm leading-[22px] text-text-secondary flex-shrink-0">开场白播放</div>
                            <div className=" ml-2  ">
                                接通后等待用户先说话，如果静默
                                <InputNumber
                                    hideControl={true}
                                    size="mini"
                                    value={
                                        localData.open_words?.wait_time_since_connected ? localData.open_words.wait_time_since_connected / 1000 : 0
                                    }
                                    onChange={handleOpenWaitTimesChange}
                                    className="maxInput inline-block  mx-2 w-10 "
                                />
                                秒后，播放开场白
                            </div>
                        </ItemScript>
                    ) : (
                        <ItemScript activeKey={activeKey} value={localData.farewell} onChange={handleScriptChange}>
                            <div className="text-sm leading-[22px] text-text-secondary flex-shrink-0">挂断策略</div>
                            <div className=" ml-2 ">
                                客户连续无回应
                                <InputNumber
                                    hideControl={true}
                                    size="mini"
                                    value={localData.silence_ask?.max_ask_times}
                                    onChange={handleSilenceMaxAskTimesChange}
                                    className="maxInput  inline-block  mx-2 "
                                />
                                次或对话超过多少
                                <InputNumber
                                    hideControl={true}
                                    size="mini"
                                    className="maxInput inline-block  mx-2  "
                                    value={localData.conversation_max_minutes}
                                    onChange={handleMaxMinutesChange}
                                />
                                分钟，自动播放结束语并挂断。
                            </div>
                        </ItemScript>
                    )}
                </div>
            </Item>
            <Item title={'事件触发'} className="px-4 py-3 border-b">
                <ItemSwitch title={'无回应'} tip={'对话过程中长时间不回复'} width={'w-20'} className={'mt-4'}>
                    <div className="">
                        客户
                        <InputNumber
                            hideControl={true}
                            size="mini"
                            value={localData.silence_ask?.wait_time_since_last_words ? localData.silence_ask.wait_time_since_last_words / 1000 : 0}
                            onChange={handleSilenceAskWaitTimeChange}
                            className="maxInput  inline-block  mx-2 "
                        />
                        秒无回复，大模型自动追问
                    </div>
                </ItemSwitch>
                <ItemSwitch title={'语气承接'} tip={'等待大模型回复时间较长时，语气词过渡'} width={'w-20 '} className={'mt-4'}>
                    <div className="">
                        客户说话后
                        <InputNumber
                            hideControl={true}
                            size="mini"
                            value={localData.gap_words?.max_gap_time ? localData.gap_words.max_gap_time / 1000 : 0}
                            onChange={handleTemaxGapTimeChange}
                            className="maxInput inline-block mx-2 "
                        />
                        秒，如果大模型还未说话，先播放语气助词过渡
                    </div>
                </ItemSwitch>
            </Item>
            <Item title={'打断开关'} className="px-4 py-3">
                <ItemSwitch
                    title={'开场白支持打断'}
                    tip={'播放开场白时允许客户打断'}
                    width={'w-48'}
                    className={'mt-4'}
                    leftChildren={
                        <Switch
                            size="small"
                            checked={localData.interrupt?.open_words_interrupt || false}
                            onChange={(checked) => handleInterruptChange('open_words_interrupt', checked)}
                        />
                    }
                ></ItemSwitch>
                <ItemSwitch
                    title={'结束语支持打断'}
                    tip={'播放结束语时允许客户打断'}
                    width={'w-48 '}
                    className={'mt-4'}
                    leftChildren={
                        <Switch
                            size="small"
                            checked={localData.interrupt?.farewell_interrupt}
                            onChange={(enabled) => handleInterruptChange('farewell_interrupt', enabled)}
                        />
                    }
                ></ItemSwitch>
                <ItemSwitch
                    title={'其他对话支持打断'}
                    tip={'对话过程中允许客户打断'}
                    width={'w-48'}
                    className={'mt-4'}
                    leftChildren={
                        <Switch
                            size="small"
                            checked={localData.interrupt?.other_interrupt}
                            onChange={(enabled) => handleInterruptChange('other_interrupt', enabled)}
                        />
                    }
                ></ItemSwitch>
            </Item>
        </FeaturePanel>
    );
};

export default React.memo(ConfigDataset);
