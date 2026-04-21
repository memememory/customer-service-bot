'use client';
import type { FC } from 'react';
import React, { useEffect, useRef } from 'react';
import { produce } from 'immer';
import { useBoolean, useScroll } from 'ahooks';
import { useContext } from 'use-context-selector';
import ConfigContext from '@/context/DebugConfigContext';
import { useModalContext } from '@/context/ModalContext';

import { useFormattingChangedDispatcher } from '../DebugView/hooks';

import ConfigPrompt from '../ConfigPrompt';
import ConfigDataset from '../ConfigDataset';
import ConfigMcp from '../ConfigMcp';
import ResponseModeConfig from '../ResponseMode';
import PersonalizedConfig from '../Features/ChatEnhanceConfig/PersonalizedConfig';
import ChatEnhanceConfig from '../Features/ChatEnhanceConfig';
import AddFeatureBtn from '../Features/AddFeatureBtn';
import ChooseFeatureModal from '../Features/ChooseFeatureModal';
import useFeature from '../Features/useFeature';
import Toolbox from '../Toolbox';

import { type AppType, APP_MODELS_LIST, AppModesEnum } from '@/types/app';
import type { ModelConfig, CitationConfig, PersonalizationConfig, ModerationConfig, SuggestedQuestionsAfterAnswerConfig } from '@/types/debug';

const AppConfig = () => {
    const {
        appId,
        mode,
        modelConfig,
        setModelConfig,
        setPrevPromptConfig,
        introduction,
        setIntroduction,
        suggestedQuestions,
        setSuggestedQuestions,
        suggestedQuestionsAfterAnswerConfig,
        setSuggestedQuestionsAfterAnswerConfig,
        citationConfig,
        setCitationConfig,
        personalizationConfig,
        setPersonalizationConfig,
        moderationConfig,
        setModerationConfig,
    } = useContext(ConfigContext);
    const isChatApp = APP_MODELS_LIST.includes(AppModesEnum.Chat);

    const { setShowPersonalizationConfigModal, setShowModerationSettingModal } = useModalContext();

    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const promptTemplate = modelConfig.configs.prompt_template;

    const [chooseFeatureVisible, { setTrue: showChooseFeature, setFalse: hideChooseFeature }] = useBoolean(false);
    const { featureConfig, handleFeatureChange } = useFeature({
        introduction,
        setIntroduction,
        suggestedQuestionsAfterAnswer: suggestedQuestionsAfterAnswerConfig.enabled,
        setSuggestedQuestionsAfterAnswer: (value) => {
            setSuggestedQuestionsAfterAnswerConfig(
                produce(suggestedQuestionsAfterAnswerConfig, (draft: SuggestedQuestionsAfterAnswerConfig) => {
                    draft.enabled = value;
                })
            );
            formattingChangedDispatcher();
        },
        citation: citationConfig.enabled,
        setCitation: (value) => {
            setCitationConfig(
                produce(citationConfig, (draft: CitationConfig) => {
                    draft.enabled = value;
                })
            );
            formattingChangedDispatcher();
        },
        personalization: personalizationConfig.enabled,
        setPersonalization: (value) => {
            setPersonalizationConfig(
                produce(personalizationConfig, (draft: PersonalizationConfig) => {
                    draft.enabled = value;
                })
            );
            if (value) {
                setShowPersonalizationConfigModal({
                    payload: {
                        ...personalizationConfig,
                        enabled: true,
                    },
                    onSaveCallback: (newConfig: PersonalizationConfig) => {
                        setPersonalizationConfig(newConfig);
                        // 当个性化配置保存时，触发格式变更通知
                        formattingChangedDispatcher();
                    },
                    onCancelCallback: () => {
                        const newConfig = produce(personalizationConfig, (draft: PersonalizationConfig) => {
                            draft.enabled = false;
                        });
                        setPersonalizationConfig(newConfig);
                        showChooseFeature();
                    },
                });
                hideChooseFeature();
            }
        },
        moderation: moderationConfig.enabled,
        setModeration: (value) => {
            setModerationConfig(
                produce(moderationConfig, (draft: ModerationConfig) => {
                    draft.enabled = value;
                })
            );
            if (value && !moderationConfig.type) {
                setShowModerationSettingModal({
                    payload: {
                        enabled: true,
                        type: 'keywords',
                        config: {
                            keywords: '',
                            inputs_config: {
                                enabled: true,
                                preset_response: '',
                            },
                        },
                    },
                    onSaveCallback: setModerationConfig,
                    onCancelCallback: () => {
                        setModerationConfig(
                            produce(moderationConfig, (draft: ModerationConfig) => {
                                draft.enabled = false;
                                showChooseFeature();
                            })
                        );
                    },
                });
                hideChooseFeature();
            }
        },
    });

    const hasChatConfig =
        isChatApp &&
        (featureConfig.openingStatement || featureConfig.suggestedQuestionsAfterAnswer || featureConfig.citation || featureConfig.personalization);
    const hasToolbox = moderationConfig.enabled;

    // simple mode
    const handlePromptChange = (newTemplate: string) => {
        // 更新 personalizationConfig.agent_character 并自动启用
        const newPersonalizationConfig = produce(personalizationConfig, (draft: PersonalizationConfig) => {
            draft.agent_character = newTemplate;
            draft.enabled = true; // 自动启用个性化配置
            // service_scope 和 default_answer 保持原值（默认为空）
        });
        setPersonalizationConfig(newPersonalizationConfig);

        if (personalizationConfig.agent_character !== newTemplate) {
            formattingChangedDispatcher();
        }
    };

    const wrapRef = useRef<HTMLDivElement>(null);
    const wrapScroll = useScroll(wrapRef);
    const toBottomHeight = (() => {
        if (!wrapRef.current) return 999;
        const elem = wrapRef.current;
        const { clientHeight } = elem;
        const value = (wrapScroll?.top || 0) + clientHeight;
        return value;
    })();

    return (
        <div ref={wrapRef} className="grow relative h-0 pb-[50px] overflow-y-auto">
            <ConfigPrompt
                className="h-[210px]"
                mode={mode as AppType}
                promptTemplate={personalizationConfig.agent_character || ''}
                onChange={handlePromptChange}
                noResize={true}
            />
            {/* Dataset config */}
            <ConfigDataset />
            {/* ChatMode config */}
            <ResponseModeConfig />
            {/* MCP config */}
            <ConfigMcp />
            {/* ChatConfig */}
            {hasChatConfig && (
                <ChatEnhanceConfig
                    isShowOpeningStatement={featureConfig.openingStatement}
                    openingStatementConfig={{
                        value: introduction,
                        onChange: setIntroduction,
                        suggestedQuestions,
                        onSuggestedQuestionsChange: setSuggestedQuestions,
                    }}
                    isShowPersonalizedConfig={featureConfig.personalization}
                    personalizationConfig={personalizationConfig}
                    isShowSuggestedQuestionsAfterAnswer={featureConfig.suggestedQuestionsAfterAnswer}
                    isShowTextToSpeech={false}
                    isShowSpeechText={false}
                    isShowCitation={featureConfig.citation}
                />
            )}

            {/* Toolbox */}
            {hasToolbox && (
                <Toolbox
                    showModerationSettings={moderationConfig.enabled}
                    // showAnnotation={isChatApp && featureConfig.annotation}
                    // onEmbeddingChange={handleEnableAnnotation}
                    // onScoreChange={setScore}
                />
            )}

            <AddFeatureBtn toBottomHeight={toBottomHeight} onClick={showChooseFeature} />
            {chooseFeatureVisible && (
                <ChooseFeatureModal
                    isShow={chooseFeatureVisible}
                    onClose={hideChooseFeature}
                    isChatApp={isChatApp}
                    config={featureConfig}
                    onChange={handleFeatureChange}
                    showSpeechToTextItem={false}
                    showTextToSpeechItem={false}
                />
            )}
        </div>
    );
};

export default React.memo(AppConfig);
