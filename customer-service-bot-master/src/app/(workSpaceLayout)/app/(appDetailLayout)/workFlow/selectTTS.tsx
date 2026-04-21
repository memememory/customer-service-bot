'use client';
import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Table, Tag, Spin, Select, Slider, InputNumber } from '@arco-design/web-react';
const { Option } = Select;
import { IconCaretRight, IconCheck } from '@arco-design/web-react/icon';

import ModalBox from '@/app/components/Widget/Modal';
import classNames from '@/utils/classnames';
import { useLanguage } from '@/context/i18n';
import '../index.css';
import { downloadVoiceListen, downloadVoiceBglisten } from '@/services/debug';

type AppEditModalProps = {
    visible: boolean;
    ttsTableData: any;
    asrModel: any;
    ttsModel: any;
    bg_noise: any;
    onSuccess: (record, bg_noise) => void;
    onClose: () => void;
};

// 语速选项配置
const speechRateOptions = [
    { value: -400, label: '极慢' },
    { value: -200, label: '较慢' },
    { value: 0, label: '正常' },
    { value: 200, label: '较快' },
    { value: 400, label: '极快' },
];

const SelectTTs = ({ visible, ttsTableData, asrModel, ttsModel, bg_noise, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    // 当前选中的语音ID
    const [selectedVoiceId, setSelectedVoiceId] = useState(ttsModel?.voice_id || '');

    // 当前选中的背景音ID
    const [selectedBgId, setSelectedBgId] = useState(bg_noise?.noise_file || '');

    // 语音数据状态（包含每条数据的独立语速和音量）
    const [voiceDataState, setVoiceDataState] = useState([]);

    // 背景音数据
    const backgroundSounds = [
        {
            id: 1,
            mix_ratio: bg_noise.mix_ratio * 100 || 5,
            name: '咖啡馆',
            noise_file: 'bg_1.wav',
            features: ['轻松', '室内', '交谈声'],
        },
    ];
    const [bgData, setBgData] = useState(backgroundSounds);

    useEffect(() => {
        filteredTtsData();
    }, []);
    const filteredTtsData = () => {
        const currentLanguage = ttsModel?.language;
        if (!currentLanguage) {
            return ttsTableData;
        }
        // 根据tts_model.language过滤语音列表
        const filteredData = ttsTableData.filter((record) => {
            const language = record.languages;
            return language.includes(currentLanguage);
        });
        let data = filteredData.map((item) => {
            const isMatchedModel = ttsModel?.voice_id === item.voice_id;
            const speech_rate = isMatchedModel ? ttsModel?.speech_rate : item.speech_rate || 0;
            const volume = isMatchedModel ? ttsModel?.volume : item.volume || 60;
            return {
                ...item,
                speech_rate: speech_rate,
                volume: volume,
            };
        });
        setVoiceDataState(data);
    };
    const updateSpeechRate = (index, value) => {
        clearAudio();
        const newVoiceData = [...voiceDataState];
        newVoiceData[index] = {
            ...newVoiceData[index],
            speech_rate: value,
        };
        setVoiceDataState(newVoiceData);
    };
    const updatevolume = (index, value) => {
        clearAudio();
        const newVoiceData = [...voiceDataState];
        newVoiceData[index] = {
            ...newVoiceData[index],
            volume: value,
        };
        setVoiceDataState(newVoiceData);
    };
    const updateBgvolume = (index, value) => {
        clearAudio();
        const newBgData = [...bgData];
        newBgData[index] = {
            ...newBgData[index],
            mix_ratio: value,
        };
        setBgData(newBgData);
    };
    /**
     * 试听功能
     * 1、下载功能 loading
     * 2、播放功能
     * 3、切换音频-再次播放功能
     */

    // 音频相关
    const audioPlayerRef = useRef<HTMLAudioElement>(null);
    const [audioUrl, setAudioUrl] = useState('');
    const [listenLoading, setListenLoading] = useState(false);
    // 语音功能缓存 - 加入语速和音量参数
    const [audioDataDict, setAudioDataDict] = useState<Record<string, string>>({});
    // 背景音缓存
    const [bgAudioDataDict, setBgAudioDataDict] = useState<Record<string, string>>({});

    // 清空音频
    const clearAudio = useCallback(() => {
        try {
            setAudioUrl('');
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
                audioPlayerRef.current.currentTime = 0;
            }
        } catch (error) {}
    }, []);

    // 试听语音 - 使用当前数据的语速和音量
    const handleListenExample = useCallback(
        async (record, e: React.MouseEvent) => {
            e.stopPropagation();

            try {
                clearAudio();
                setListenLoading(true);

                // 使用当前记录的语速和音量
                const currentSpeechRate = record.speech_rate || 0;
                const currentvolume = record.volume;

                // 缓存键包含语音ID、语速和音量，确保缓存唯一性
                const cacheKey = `${record.voice_id}_${currentSpeechRate}_${currentvolume}_${ttsModel?.language || ''}`;

                if (audioDataDict[cacheKey]) {
                    setAudioUrl(audioDataDict[cacheKey]);
                } else {
                    let res = await downloadVoiceListen({
                        model_id: record.id,
                        voice_id: record.voice_id,
                        text: '你好，我是智能助手，有什么可以帮您',
                        sample_rate: 16000,
                        speech_rate: currentSpeechRate,
                        volume: currentvolume,
                        language: ttsModel?.language,
                    });
                    const blob = new Blob([res], { type: 'audio/mp3' });
                    let audioData = URL.createObjectURL(blob);
                    setAudioUrl(audioData);
                    setAudioDataDict((prev) => ({
                        ...prev,
                        [cacheKey]: audioData,
                    }));
                }

                if (audioPlayerRef.current) {
                    audioPlayerRef.current.volume = record.volume / 100;
                    audioPlayerRef.current.load();
                    await audioPlayerRef.current.play();
                }
            } catch (error) {
                // Message.error('语音试听失败');
            } finally {
                setListenLoading(false);
            }
        },
        [audioDataDict]
    );

    // 试听背景音
    const handleListenBackground = useCallback(
        async (bgSound, e: React.MouseEvent) => {
            e.stopPropagation();

            try {
                clearAudio();
                setListenLoading(true);

                // 获取当前选中语音的音量作为背景音音量
                const cacheKey = `${bgSound.noise_file}`;

                if (bgAudioDataDict[cacheKey]) {
                    setAudioUrl(bgAudioDataDict[cacheKey]);
                } else {
                    let res = await downloadVoiceBglisten({
                        bg_file: bgSound.noise_file,
                    });
                    const blob = new Blob([res], { type: 'audio/wav' });
                    let audioData = URL.createObjectURL(blob);
                    setAudioUrl(audioData);
                    setBgAudioDataDict((prev) => ({
                        ...prev,
                        [cacheKey]: audioData,
                    }));
                }

                if (audioPlayerRef.current) {
                    audioPlayerRef.current.volume = bgSound.mix_ratio / 100;
                    audioPlayerRef.current.load();
                    await audioPlayerRef.current.play();
                }
            } catch (error) {
            } finally {
                setListenLoading(false);
            }
        },
        [bgAudioDataDict]
    );

    // 选中语音行
    const handleSelectVoice = (record) => {
        setSelectedVoiceId(record.voice_id);
    };

    // 选中背景音行
    const handleSelectBackground = (bgSound) => {
        setSelectedBgId(bgSound.noise_file);
    };

    // 保存按钮点击事件
    const handleSave = () => {
        const voiceIndex = voiceDataState.findIndex((item) => item.voice_id === selectedVoiceId);
        const newVoiceData = voiceDataState[voiceIndex];

        const bgIndex = bgData.findIndex((item) => item.noise_file === selectedBgId);
        const newBgData = bgData[bgIndex];
        onSuccess(newVoiceData, newBgData);
        clearAudio();
    };

    const audioPlay = () => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.play();
        }
    };

    // 人声表格列配置
    const voiceColumns = [
        {
            title: '试听',
            dataIndex: 'voice_id',
            width: 60,
            render: (voiceId: string, record) => (
                <IconCaretRight onClick={(e) => handleListenExample(record, e)} style={{ cursor: 'pointer', transition: 'transform 0.2s' }} />
            ),
        },
        {
            title: '语音',
            dataIndex: 'voice',
            key: 'voice',
            ellipsis: true,
        },
        {
            title: '特征',
            dataIndex: 'features',
            key: 'features',
            render: (features: string[]) => (
                <div className="flex flex-wrap gap-2">
                    {features.map((txt, i) => (
                        <Tag key={i} color={'#ECF3FF'} style={{ color: '#2563EB', borderRadius: '4px' }}>
                            {txt}
                        </Tag>
                    ))}
                </div>
            ),
        },
        {
            title: '供应商',
            dataIndex: 'provider_name',
            key: 'provider_name',
            ellipsis: true,
        },
        {
            title: '语速',
            key: 'speech_rate',
            render: (_: any, record, index) => (
                <Select
                    value={record.speech_rate || 0}
                    className={'tableSelect'}
                    style={{ width: '80px', borderRadius: '8px' }}
                    onChange={(value) => updateSpeechRate(index, value)}
                >
                    {speechRateOptions.map((option) => (
                        <Option key={option.value} value={option.value}>
                            {option.label}
                        </Option>
                    ))}
                </Select>
            ),
        },
        {
            title: '音量',
            key: 'volume',
            width: 280,
            render: (_: any, record, index) => {
                const isActive = record.voice_id === selectedVoiceId;
                return (
                    <div className="flex items-center pl-1 relative">
                        <Slider
                            style={{ width: '164px' }}
                            min={0}
                            max={100}
                            value={record.volume}
                            onChange={(value) => updatevolume(index, value)}
                            showInput={{
                                hideControl: true,
                                style: {
                                    width: 50,
                                    borderRadius: '8px',
                                },
                            }}
                        />

                        {isActive && (
                            <IconCheck
                                style={{
                                    position: 'absolute',
                                    right: 0,
                                    width: '20px',
                                    height: '20px',
                                    color: '#2563EB',
                                }}
                            />
                        )}
                    </div>
                );
            },
        },
    ];

    // 背景音表格列配置
    const backgroundColumns = [
        {
            title: '试听',
            dataIndex: 'id',
            width: 60,
            render: (id: string, record) => (
                <IconCaretRight onClick={(e) => handleListenBackground(record, e)} style={{ cursor: 'pointer', transition: 'transform 0.2s' }} />
            ),
        },
        {
            title: '背景音',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '特征',
            dataIndex: 'features',
            key: 'features',
            render: (features: string[]) => (
                <div className="flex flex-wrap gap-2">
                    {features.map((txt, i) => (
                        <Tag key={i} color={'#ECF3FF'} style={{ color: '#2563EB', borderRadius: '4px' }}>
                            {txt}
                        </Tag>
                    ))}
                </div>
            ),
        },
        {
            title: '语音ID',
            dataIndex: 'noise_file',
            key: 'noise_file',
        },
        {
            title: '音量',
            key: 'mix_ratio',
            width: 294,
            render: (_, record, index) => {
                const isActive = record.noise_file === selectedBgId;
                return (
                    <div className="flex items-center pl-1 relative">
                        <Slider
                            style={{ width: '164px' }}
                            min={0}
                            max={100}
                            value={record.mix_ratio}
                            onChange={(value) => updateBgvolume(index, value)}
                            showInput={{
                                hideControl: true,
                                style: {
                                    width: 50,
                                    borderRadius: '8px',
                                },
                            }}
                        />
                        {isActive && (
                            <IconCheck
                                style={{
                                    position: 'absolute',
                                    right: 0,
                                    width: '20px',
                                    height: '20px',
                                    color: '#2563EB',
                                }}
                            />
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <ModalBox
            visible={visible}
            alignCenter={false}
            onCancel={() => {
                clearAudio();
                onClose();
            }}
            onConfirm={handleSave}
            cancelText={t('common.operation.cancel')}
            okText={t('common.operation.save')}
            className="w-[1000px] "
        >
            <div className="mb-6 text-lg font-semibold text-text-primary">语音设置</div>

            {/* 人声设置区域 */}
            <div className="mb-6">
                <div className="mb-2  text-text-primary font-medium">人声设置</div>
                <Table
                    data={voiceDataState}
                    columns={voiceColumns}
                    rowKey="voice_id"
                    scroll={{ y: 294 }}
                    className={'ttsTableRow'}
                    rowClassName={(record) =>
                        classNames({
                            ttsActive: record.voice_id === selectedVoiceId,
                        })
                    }
                    onRow={(record) => ({
                        onClick: () => handleSelectVoice(record),
                    })}
                    pagination={false}
                    borderCell={false}
                    border={false}
                    loading={listenLoading}
                />
            </div>

            {/* 背景音设置区域 */}
            <div className="mb-6">
                <div className="mb-2 text-text-primary font-medium">背景音设置</div>
                <Table
                    data={bgData}
                    columns={backgroundColumns}
                    rowKey="id"
                    className={'ttsTableRow'}
                    onRow={(record) => ({
                        onClick: () => handleSelectBackground(record),
                    })}
                    rowClassName={(record) =>
                        classNames({
                            ttsActive: record.noise_file === selectedBgId,
                        })
                    }
                    pagination={false}
                    borderCell={false}
                    border={false}
                    loading={listenLoading}
                />
            </div>
            <audio ref={audioPlayerRef} src={audioUrl} onCanPlayThrough={audioPlay}></audio>
        </ModalBox>
    );
};

export default React.memo(SelectTTs);
