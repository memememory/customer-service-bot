'use client';

import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Input, Message } from '@arco-design/web-react';

import ModalBox from '@/app/components/Widget/Modal';
import { PersonalizationConfig } from '@/types/debug';

const TextArea = Input.TextArea;

type PersonalizedConfigModalProps = {
    data: PersonalizationConfig;
    onCancel: () => void;
    onSave: (personalizationConfig: PersonalizationConfig) => void;
};

const PersonalizedConfigModal = ({ data, onCancel, onSave }: PersonalizedConfigModalProps) => {
    const { t } = useTranslation();
    const [formState, setFormState] = useState<PersonalizationConfig>(data);

    const handleSave = () => {
        if (!formState.agent_character) {
            Message.error(t('appDebug.feature.personalization.agentCharacterRequired'));
            return;
        }
        onSave(formState);
    };

    return (
        <ModalBox
            alignCenter={false}
            visible
            className="sm:min-w-[528px]"
            closable={false}
            title={t('appDebug.feature.personalization.title')}
            footer={null}
        >
            <div className="py-6 space-y-6">
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="agentCharacter">
                            {t('appDebug.feature.personalization.agentCharacter')}
                        </label>
                    </div>
                    <TextArea
                        id="agentCharacter"
                        placeholder={t('appDebug.feature.personalization.agentCharacterPlaceholder')}
                        value={formState.agent_character}
                        style={{ minHeight: 60 }}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                agent_character: val,
                            });
                        }}
                    />
                </div>
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="mb-2 text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="serviceScope">
                            {t('appDebug.feature.personalization.serviceScope')}
                        </label>
                    </div>
                    <TextArea
                        id="serviceScope"
                        placeholder={t('appDebug.feature.personalization.serviceScopePlaceholder')}
                        value={formState.service_scope}
                        style={{ minHeight: 120 }}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                service_scope: val,
                            });
                        }}
                    />
                </div>
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="mb-2 text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="defaultAnswer">
                            {t('appDebug.feature.personalization.defaultAnswer')}
                        </label>
                    </div>
                    <TextArea
                        id="defaultAnswer"
                        placeholder={t('appDebug.feature.personalization.defaultAnswerPlaceholder')}
                        value={formState.default_answer}
                        style={{ minHeight: 60 }}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                default_answer: val,
                            });
                        }}
                    />
                </div>
            </div>
            <div className="mt-6 flex justify-end">
                <Button className="mr-2 flex-shrink-0" onClick={onCancel}>
                    {t('common.operation.cancel')}
                </Button>
                <Button type="primary" className="flex-shrink-0" onClick={handleSave}>
                    {t('common.operation.save')}
                </Button>
            </div>
        </ModalBox>
    );
};

export default memo(PersonalizedConfigModal);
