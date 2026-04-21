import type { ChangeEvent, FC } from 'react';
import { useState } from 'react';
import { Button, Message } from '@arco-design/web-react';
import useSWR from 'swr';
import { useContext } from 'use-context-selector';
import { useTranslation } from 'react-i18next';
import ModerationContent from './ModerationContent';
import Modal from '@/app/components/Widget/Modal';

import classNames from '@/utils/classnames';
import { useI18n } from '@/context/i18n';
import { LanguagesSupported } from '@/i18n/language';

import type { ModerationConfig, ModerationContentConfig } from '@/types/debug';
import type { CodeBasedExtensionItem } from '@/types/common';

enum SystemType {
    OpenAIModeration = 'openai_moderation',
    Keywords = 'keywords',
    Api = 'api',
}

const systemTypes = Object.values(SystemType);

type Provider = {
    key: string;
    name: string;
    form_schema?: CodeBasedExtensionItem['form_schema'];
};

type ModerationSettingModalProps = {
    data: ModerationConfig;
    onCancel: () => void;
    onSave: (moderationConfig: ModerationConfig) => void;
};

const ModerationSettingModal: FC<ModerationSettingModalProps> = ({ data, onCancel, onSave }) => {
    const { t } = useTranslation();
    const { locale } = useI18n();

    const [localeData, setLocaleData] = useState<ModerationConfig>(data);

    const providers: Provider[] = [
        {
            key: 'keywords',
            name: t('appDebug.feature.moderation.modal.provider.keywords'),
        },
    ];

    const currentProvider = providers.find((provider) => provider.key === localeData.type);

    const handleDataTypeChange = (type: string) => {
        let config: undefined | Record<string, any>;
        const currProvider = providers.find((provider) => provider.key === type);

        if (systemTypes.findIndex((t) => t === type) < 0 && currProvider?.form_schema) {
            config = currProvider?.form_schema.reduce((prev, next) => {
                prev[next.variable] = next.default;
                return prev;
            }, {} as Record<string, any>);
        }
        setLocaleData({
            ...localeData,
            type,
            config,
        });
    };

    const handleDataKeywordsChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;

        const arr = value.split('\n').reduce((prev: string[], next: string) => {
            if (next !== '') prev.push(next.slice(0, 100));
            if (next === '' && prev[prev.length - 1] !== '') prev.push(next);

            return prev;
        }, []);

        setLocaleData({
            ...localeData,
            config: {
                ...localeData.config,
                keywords: arr.slice(0, 100).join('\n'),
            },
        });
    };

    const handleDataContentChange = (contentType: string, contentConfig: ModerationContentConfig) => {
        setLocaleData({
            ...localeData,
            config: {
                ...localeData.config,
                [contentType]: contentConfig,
            },
        });
    };

    const formatData = (originData: ModerationConfig) => {
        const { enabled, type, config } = originData;
        const { inputs_config, outputs_config } = config!;
        const params: Record<string, string | undefined> = {};

        if (type === 'keywords') params.keywords = config?.keywords;

        if (type === 'api') params.api_based_extension_id = config?.api_based_extension_id;

        if (systemTypes.findIndex((t) => t === type) < 0 && currentProvider?.form_schema) {
            currentProvider.form_schema.forEach((form) => {
                params[form.variable] = config?.[form.variable];
            });
        }

        return {
            type,
            enabled,
            config: {
                inputs_config: inputs_config || { enabled: false },
                outputs_config: outputs_config || { enabled: false },
                ...params,
            },
        };
    };

    const handleSave = () => {
        if (!localeData.config?.inputs_config?.enabled && !localeData.config?.outputs_config?.enabled) {
            Message.error(t('appDebug.feature.moderation.modal.content.condition'));
            return;
        }
        if (localeData.type === 'keywords' && !localeData.config.keywords) {
            Message.error(t('appDebug.errorMessage.valueOfVarRequired', { key: locale !== LanguagesSupported[1] ? 'keywords' : '关键词' }));
            return;
        }

        if (localeData.config.inputs_config?.enabled && !localeData.config.inputs_config.preset_response && localeData.type !== 'api') {
            Message.error(t('appDebug.feature.moderation.modal.content.errorMessage'));
            return;
        }

        if (localeData.config.outputs_config?.enabled && !localeData.config.outputs_config.preset_response && localeData.type !== 'api') {
            Message.error(t('appDebug.feature.moderation.modal.content.errorMessage'));
            return;
        }
        onSave(formatData(localeData));
    };

    return (
        <Modal visible closable={false} style={{ top: 0 }} className="!p-8 !pb-6 !mt-14 !max-w-none !w-[640px]" footer={null}>
            <div className="mb-2 text-xl font-semibold text-[#1D2939]">{t('appDebug.feature.moderation.modal.title')}</div>
            <div className="py-2">
                <div className="leading-9 text-sm font-medium text-gray-900">{t('appDebug.feature.moderation.modal.provider.title')}</div>
                <div className="grid gap-2.5 grid-cols-3">
                    {providers.map((provider) => (
                        <div
                            key={provider.key}
                            className={classNames(
                                'flex items-center px-3 py-2 rounded-lg text-sm text-gray-900 cursor-pointer',
                                localeData.type === provider.key
                                    ? 'bg-white border-[1.5px] border-primary-600 shadow-sm'
                                    : 'border border-gray-100 bg-gray-50'
                                // localeData.type === SystemType.OpenAIModeration && provider.key === SystemType.OpenAIModeration && !isOpenAIProviderConfigured && 'opacity-50',
                            )}
                            onClick={() => handleDataTypeChange(provider.key)}
                        >
                            <div
                                className={classNames(
                                    'mr-2 w-4 h-4 rounded-full border',
                                    localeData.type === provider.key ? 'border-[5px] border-primary-600' : 'border border-gray-300'
                                )}
                            />
                            {provider.name}
                        </div>
                    ))}
                </div>
                {localeData.type === 'keywords' && (
                    <div className="py-2">
                        <div className="mb-1 text-sm font-medium text-gray-900">{t('appDebug.feature.moderation.modal.provider.keywords')}</div>
                        <div className="mb-2 text-xs text-gray-500">{t('appDebug.feature.moderation.modal.keywords.tip')}</div>
                        <div className="relative px-3 py-2 h-[88px] bg-gray-100 rounded-lg">
                            <textarea
                                value={localeData.config?.keywords || ''}
                                onChange={handleDataKeywordsChange}
                                className="block w-full h-full bg-transparent text-sm outline-none appearance-none resize-none"
                                placeholder={t('appDebug.feature.moderation.modal.keywords.placeholder') || ''}
                            />
                            <div className="absolute bottom-2 right-2 flex items-center px-1 h-5 rounded-md bg-gray-50 text-xs font-medium text-gray-300">
                                <span>{(localeData.config?.keywords || '').split('\n').filter(Boolean).length}</span>/
                                <span className="text-gray-500">100 {t('appDebug.feature.moderation.modal.keywords.line')}</span>
                            </div>
                        </div>
                    </div>
                )}
                <div className="my-3 h-[1px] bg-gradient-to-r from-[#F3F4F6]"></div>
                <ModerationContent
                    title={t('appDebug.feature.moderation.modal.content.input') || ''}
                    config={localeData.config?.inputs_config || { enabled: false, preset_response: '' }}
                    onConfigChange={(config) => handleDataContentChange('inputs_config', config)}
                    info={(localeData.type === 'api' && t('appDebug.feature.moderation.modal.content.fromApi')) || ''}
                    showPreset={!(localeData.type === 'api')}
                />
                <ModerationContent
                    title={t('appDebug.feature.moderation.modal.content.output') || ''}
                    config={localeData.config?.outputs_config || { enabled: false, preset_response: '' }}
                    onConfigChange={(config) => handleDataContentChange('outputs_config', config)}
                    info={(localeData.type === 'api' && t('appDebug.feature.moderation.modal.content.fromApi')) || ''}
                    showPreset={!(localeData.type === 'api')}
                />
                <div className="mt-1 mb-8 text-xs font-medium text-gray-500">{t('appDebug.feature.moderation.modal.content.condition')}</div>
                <div className="flex items-center justify-end">
                    <Button onClick={onCancel} className="mr-2">
                        {t('common.operation.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        onClick={handleSave}
                        // disabled={localeData.type === SystemType.OpenAIModeration && !isOpenAIProviderConfigured}
                    >
                        {t('common.operation.save')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ModerationSettingModal;
