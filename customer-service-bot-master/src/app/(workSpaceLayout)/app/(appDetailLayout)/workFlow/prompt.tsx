'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { Dropdown, Input, Menu, Button, Grid, Spin } from '@arco-design/web-react';
const Row = Grid.Row;
const Col = Grid.Col;
import classNames from '@/utils/classnames';
import { IconDown, IconRobot, IconSettings } from '@arco-design/web-react/icon';
import { useChatDataContext } from '../chatDataContext';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import { produce } from 'immer';
import ModelParameterPanel from '@/app/components/ModelProvider/ModelParameterPanel';
import AiCreate from '@/assets/icons/aiCreate.svg';
import { ModelConfig } from '@/types/debug';
import { AppType } from '@/types/app';
import { providerModelList, defaultModel, setDefaultModel } from '@/services/user';
import { optimizePrompt } from '@/services/app';
import SelectTTS from './selectTTS';
import SelectMode from './selectMode';
import ModelIcon from '@/app/components/ModelProvider/ModelIcon';
import { useLanguage } from '@/context/i18n';
import ConfigPrompt from '@/app/components/App/Configuration/ConfigPrompt';
import ConfigPromptNew from '@/app/components/App/Configuration/ConfigPromptNew';
import '../index.css';
import Advanced from '@/assets/icons/advanced.svg';
import China from '@/assets/images/china.png';
import British from '@/assets/images/British.png';
import Image from 'next/image';
import LlmModelName from './llmModelName';
interface PromptProps {
    modelConfig: ModelConfig;
    setModelConfig: (config: ModelConfig) => void;
}

const Prompt: React.FC<PromptProps> = ({ modelConfig, setModelConfig }) => {
    const language = useLanguage();
    const [ttsModal, setTtsModal] = useState(false);
    const [defaultModelData, setDefaultModelData] = useState<any>(null); // 模型默认数据
    const groupId = localStorage.getItem('group_id');
    const [ttsTableData, setTtsTableData] = useState([]);
    const [asrTableData, setAsrTableData] = useState([]);
    const divRef = useRef<HTMLDivElement>(null);
    const [editorHeight, setHeight] = useState<number>(0);

    const getTTSList = () => {
        providerModelList({
            model_type: 'tts',
            group_id: groupId,
        }).then((res: any) => {
            if (res.length === 0) return;

            // 根据voictList拼接成tts列表数组
            const newVoiceList = [];
            res.forEach((provider) => {
                provider.models.forEach((model) => {
                    if (Array.isArray(model.model_properties?.voiceList)) {
                        model.model_properties.voiceList.forEach((voice) => {
                            const newVoice = {
                                ...voice,
                                id: model.id,
                                model: model.model,
                                mode: model.mode,
                                provider_name: model.provider_name,
                                provider_id: model.provider_id,
                                is_default: model.is_default,
                                labels: model.labels,
                            };
                            newVoiceList.push(newVoice);
                        });
                    }
                });
            });
            setTtsTableData(newVoiceList);
        });
    };
    const getASRList = () => {
        providerModelList({
            model_type: 'asr',
            group_id: groupId,
        }).then((res: any) => {
            if (res.length === 0) return;

            // 根据每个asr模型language拆分拼接成asr列表展示数组
            const newASRList = [];
            res.forEach((provider) => {
                provider.models.forEach((model) => {
                    if (Array.isArray(model.model_properties.languages)) {
                        model.model_properties.languages.forEach((language) => {
                            let asrItem = {
                                model_id: model.id,
                                key: `${model.id}-${language}`,
                                language: language,
                                provider_id: model.provider_id,
                            };
                            newASRList.push(asrItem);
                        });
                    }
                });
            });

            setAsrTableData(newASRList);
        });
    };

    // 获取默认模型
    const getDefault = () => {
        defaultModel({
            group_id: groupId,
            model_type: 'llm',
        }).then((res: any) => {
            setDefaultModelData(res);
        });
    };
    // 修改Prompt
    const handlePromptChange = (newTemplate: string) => {
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            draft.pre_prompt = newTemplate;
        });
        setModelConfig(newModelConfig);
    };
    useEffect(() => {
        getTTSList();
        getASRList();
        getDefault();
        if (divRef.current) {
            const h = divRef.current.offsetHeight - 32 - 284 - 30 - 20; // 算出输入框最小高度
            setHeight(h);
        }
    }, []);

    // 选择tts
    const handleTts = (item, bg_noise) => {
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            if (item) {
                draft.tts_model = {
                    ...draft.tts_model,
                    model_id: item.id,
                    voice_id: item.voice_id,
                    provider_id: item.provider_id,
                    voice: item.voice,
                    speech_rate: item.speech_rate || 0,
                    volume: item.volume || 0,
                };
            }

            // 改变背景音
            if (bg_noise) {
                draft.voice_chat_config.bg_noise = {
                    enabled: true,
                    mix_ratio: bg_noise.mix_ratio / 100,
                    noise_file: bg_noise.noise_file,
                };
            }
        });
        setModelConfig(newModelConfig);
        setTtsModal(false);
    };

    //tts语言下拉
    const [ttsLanguageVisible, setTtsLanguageVisible] = useState(false);
    const handleTtsLanguage = (language) => {
        // 根据语言确定优先使用的提供商
        let preferredProvider;
        if (language === '中文普通话') {
            preferredProvider = 'aliyun';
        } else if (language === 'English' || language === '粤语') {
            preferredProvider = 'qwen';
        }
        
        // 先筛选指定提供商的音色
        const providerVoices = ttsTableData.filter((voice) => voice.provider_name === preferredProvider);
        
        // 在指定提供商的音色中筛选支持该语言的
        const matchedVoices = providerVoices.filter((voice) => {
            return voice.languages?.some((lang) => lang.toLowerCase() === language.toLowerCase());
        });
        
        // 选择默认音色或第一个
        const matchedVoice = matchedVoices.find((voice) => voice.is_default) || matchedVoices[0];
        
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            if (!draft.tts_model) {
                draft.tts_model = {};
            }
            draft.tts_model.language = language;
            
            if (matchedVoice) {
                draft.tts_model.model_id = matchedVoice.id;
                draft.tts_model.voice_id = matchedVoice.voice_id;
                draft.tts_model.provider_id = matchedVoice.provider_id;
                draft.tts_model.voice = matchedVoice.voice;
                draft.tts_model.speech_rate = matchedVoice.speech_rate || 0;
                draft.tts_model.volume = matchedVoice.volume || 60;
            }
        });
        setModelConfig(newModelConfig);
        setTtsLanguageVisible(false);
    };
    const ttsLanguageList = (
        <div className="bg-white border border-[#E5E6EB] min-w-[180px] p-2 rounded-xl">
            {[
                { language: '中文普通话', flag: China },
                { language: 'English', flag: British },
                { language: '粤语', flag: China },
            ].map((item) => (
                <div
                    className={classNames('flex items-center h-10 px-3 rounded-lg hover:bg-gray-150', {
                        'bg-gray-150': modelConfig.tts_model?.language === item.language,
                    })}
                    key={item.language}
                    onClick={() => handleTtsLanguage(item.language)}
                    style={{ cursor: 'pointer' }}
                >
                    <div className="h-6 w-6 rounded-[10px] mr-2">
                        <Image src={item.flag} alt="logo" className="w-6 h-6" />
                    </div>
                    <div className="leading-3">{item.language}</div>
                </div>
            ))}
        </div>
    );
    //llm下拉

    const onModelChange = (provider, name, model_id, params) => {
        // 修改模型
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            draft.model = {
                ...draft.mode,
                name: name,
                provider: provider,
                completion_params: params,
            };
            draft.model_id = model_id;
        });
        setModelConfig(newModelConfig);
    };
    const onCompletionParamsChange = (data) => {
        // 修改模型参数
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            draft.model.completion_params = data;
        });
        setModelConfig(newModelConfig);
    };
    const modeModal = (
        <SelectMode
            modelConfig={modelConfig}
            defaultModelData={defaultModelData}
            onModelChange={onModelChange}
            onCompletionParamsChange={onCompletionParamsChange}
        />
    );
    //promptAiVisible
    useEffect(() => {
        setPromptTemplate(modelConfig.pre_prompt);
    }, [modelConfig.pre_prompt]);
    const [promptTemplate, setPromptTemplate] = useState(modelConfig.pre_prompt);
    const [promptAiVisible, setPromptAiVisible] = useState(false);
    const [promptAiData, setPromptAiData] = useState('');
    const promptAiChange = (item) => {
        setPromptAiVisible(true);
        if (item) {
            optimizePrompt({
                prompt: modelConfig.pre_prompt,
                bot_id: modelConfig.bot_id,
            }).then((res: any) => {
                setPromptAiData(res.optimize_prompt);
            });
        }
    };
    const promptAiClick = () => {
        setPromptAiVisible(false);
        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            draft.pre_prompt = promptAiData;
        });
        setModelConfig(newModelConfig);
        setPromptTemplate('');
    };

    return (
        <>
            <div className="bg-white h-full p-4 rounded-xl flex flex-col overflow-y-hidden">
                <div className="h-9">
                    <Row className="grid-gutter-demo h-full" gutter={8}>
                        <Col span={8}>
                            <Dropdown droplist={modeModal} position="bl" trigger="click">
                                <div className="h-9 bg-[#F7F8fA] rounded-[10px] px-2 flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="h-5 w-5 rounded-[10px] mr-2">
                                            <ModelIcon className="mr-1.5 !w-5 !h-5" />
                                        </div>
                                        {modelConfig.model_id && (
                                            // <div className="leading-3 text-xs">
                                            //     {modelConfig.model.provider}-{modelConfig.model.name}
                                            // </div>
                                            <LlmModelName modelConfig={modelConfig} />
                                        )}
                                        {!modelConfig.model_id && defaultModelData && (
                                            <div className="text-sm truncate">{defaultModelData.labels[language]}</div>
                                        )}
                                    </div>
                                    <div className="size-4 shrink-0 flex items-center justify-center">
                                        <IconDown />
                                    </div>
                                </div>
                            </Dropdown>
                        </Col>
                        <Col span={8}>
                            <Dropdown
                                droplist={ttsLanguageList}
                                position="br"
                                trigger="click"
                                popupVisible={ttsLanguageVisible}
                                onVisibleChange={setTtsLanguageVisible}
                            >
                                <div className="h-9 bg-[#F7F8fA] rounded-[10px] px-2 flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="h-6 w-6 rounded-[10px] mr-2">
                                            {(modelConfig.tts_model?.language === 'English') && <Image src={British} alt="logo" className="w-6 h-6" />}
                                            {(['中文普通话', '粤语'].includes(modelConfig.tts_model?.language) || !modelConfig.tts_model?.language) && (
                                                <Image src={China} alt="logo" className="w-6 h-6" />
                                            )}
                                        </div>

                                        <div className="text-sm truncate">
                                            {modelConfig.tts_model?.language || '中文普通话'}
                                        </div>
                                    </div>
                                    <div className="size-4 shrink-0 flex items-center justify-center">
                                        <IconDown />
                                    </div>
                                </div>
                            </Dropdown>
                        </Col>
                        <Col span={8}>
                            <div className="h-9 bg-[#F7F8fA] rounded-[10px] px-2 flex items-center justify-between" onClick={() => setTtsModal(true)}>
                                <div className="flex items-center">
                                    <div className="h-6 w-6 rounded-[10px] mr-1"></div>
                                    <div className="text-sm truncate">{modelConfig.tts_model?.voice ? modelConfig.tts_model.voice : '请选择'}</div>
                                </div>
                                <div className="size-4 shrink-0 flex items-center justify-center">
                                    <IconDown />
                                </div>
                            </div>
                        </Col>
                    </Row>
                </div>
                <div className="flex-1 mt-4 flex flex-col overflow-y-auto" ref={divRef}>
                    <div className="h-8 flex justify-between items-center leading-8 mb-1 font-bold">
                        <span>Prompt</span>
                        <PortalFollower
                            open={promptAiVisible}
                            onOpenChange={setPromptAiVisible}
                            placement="bottom-end"
                            offset={{
                                mainAxis: 4,
                            }}
                        >
                            <PortalFollowerTrigger onClick={promptAiChange}>
                                <div className="p-2 hover:bg-[#F7F8FA] rounded-lg">
                                    {' '}
                                    <AiCreate className="cursor-pointer w-4 h-4" />
                                </div>
                            </PortalFollowerTrigger>
                            <PortalFollowerContent className="z-[20]">
                                <div className="bg-white border border-[#E5E6EB] w-[440px] p-4 rounded-xl">
                                    <div className="h-[300px]">
                                        {promptAiData ? (
                                            <ConfigPromptNew
                                                mode={'chat' as AppType}
                                                readonly={true}
                                                noTitle={true}
                                                noResize={true}
                                                promptTemplate={promptAiData}
                                            />
                                        ) : (
                                            <Spin />
                                        )}
                                    </div>
                                    <div className="flex mt-4">
                                        <div className="promptAi w-16 h-8 leading-8 mr-2">
                                            <span className="promptAiText" onClick={promptAiClick}>
                                                替换
                                            </span>
                                        </div>
                                        <Button className="h-8 w-16 rounded-lg" onClick={() => setPromptAiVisible(false)}>
                                            退出
                                        </Button>
                                    </div>
                                </div>
                            </PortalFollowerContent>
                        </PortalFollower>
                    </div>
                    <div className="flex-1 rounded-md">
                        {promptTemplate && editorHeight && (
                            <ConfigPrompt
                                className="h-full"
                                editorHeight={editorHeight}
                                mode={'chat' as AppType}
                                noTitle={false}
                                promptTemplate={promptTemplate}
                                gradientBorder={false}
                                onChange={handlePromptChange}
                            />
                        )}
                    </div>
                    {/* <div className="h-[284px] mt-2">
                        <div className="h-8 leading-8 mb-1  font-bold">Advanced Prompt</div>
                        <div className="h-[238px] advanced flex items-center justify-center">
                            <div className="flex h-8 items-center px-3 text-[16px] leading-6 bg-white rounded-[10px]">
                                <Advanced className="mr-2" />
                                编辑提示树
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
            {ttsModal && (
                <SelectTTS
                    visible={ttsModal}
                    ttsTableData={ttsTableData}
                    asrModel={modelConfig.asr_model}
                    ttsModel={modelConfig.tts_model}
                    bg_noise={modelConfig.voice_chat_config.bg_noise}
                    onClose={() => setTtsModal(false)}
                    onSuccess={(record, bg_noise) => handleTts(record, bg_noise)}
                />
            )}
        </>
    );
};

export default Prompt;
