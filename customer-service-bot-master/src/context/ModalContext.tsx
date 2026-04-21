'use client';

import type { Dispatch, SetStateAction } from 'react';
import { useCallback, useState } from 'react';
import { createContext, useContext, useContextSelector } from 'use-context-selector';

import AccountSettingModal from '@/app/components/Account/AccountSetting';
import ModerationSettingModal from '@/app/components/App/Configuration/Toolbox/Moderation/ModerationSettingModal';
import PersonalizedConfigModal from '@/app/components/App/Configuration/Features/ChatEnhanceConfig/PersonalizedConfig/ParamsConfigModal';
import type { PersonalizationConfig, ModerationConfig } from '@/types/debug';

export type ModalState<T> = {
    payload: T;
    onCancelCallback?: () => void;
    onSaveCallback?: (newPayload: T) => void;
    onRemoveCallback?: (newPayload: T) => void;
    onEditCallback?: (newPayload: T) => void;
    onValidateBeforeSaveCallback?: (newPayload: T) => boolean;
    isEditMode?: boolean;
    datasetBindings?: { id: string; name: string }[];
};

export type ModalContextState = {
    setShowAccountSettingModal: Dispatch<SetStateAction<ModalState<string> | null>>;
    // setShowApiBasedExtensionModal: Dispatch<SetStateAction<ModalState<ApiBasedExtension> | null>>
    setShowPersonalizationConfigModal: Dispatch<SetStateAction<ModalState<PersonalizationConfig> | null>>;
    setShowModerationSettingModal: Dispatch<SetStateAction<ModalState<ModerationConfig> | null>>;
    // setShowExternalDataToolModal: Dispatch<SetStateAction<ModalState<ExternalDataTool> | null>>
    // setShowPricingModal: () => void
    // setShowAnnotationFullModal: () => void
    // setShowModelModal: Dispatch<SetStateAction<ModalState<ModelModalType> | null>>
    // setShowExternalKnowledgeAPIModal: Dispatch<SetStateAction<ModalState<CreateExternalAPIReq> | null>>
    // setShowModelLoadBalancingModal: Dispatch<SetStateAction<ModelLoadBalancingModalProps | null>>
    // setShowModelLoadBalancingEntryModal: Dispatch<SetStateAction<ModalState<LoadBalancingEntryModalType> | null>>
};
const ModalContext = createContext<ModalContextState>({
    setShowAccountSettingModal: () => {},
    // setShowApiBasedExtensionModal: () => { },
    setShowPersonalizationConfigModal: () => {},
    setShowModerationSettingModal: () => {},
    // setShowExternalDataToolModal: () => { },
    // setShowPricingModal: () => { },
    // setShowAnnotationFullModal: () => { },
    // setShowModelModal: () => { },
    // setShowExternalKnowledgeAPIModal: () => { },
    // setShowModelLoadBalancingModal: () => { },
    // setShowModelLoadBalancingEntryModal: () => { },
});

export const useModalContext = () => useContext(ModalContext);

type ModalContextProviderProps = {
    children: React.ReactNode;
};

export const ModalContextProvider = ({ children }: ModalContextProviderProps) => {
    const [showAccountSettingModal, setShowAccountSettingModal] = useState<ModalState<string> | null>(null);
    const handleCancelAccountSettingModal = () => {
        setShowAccountSettingModal(null);
        if (showAccountSettingModal?.onCancelCallback) showAccountSettingModal?.onCancelCallback();
    };

    const [showPersonalizationConfigModal, setShowPersonalizationConfigModal] = useState<ModalState<PersonalizationConfig> | null>(null);
    const handleCancelPersonalizedConfigModal = () => {
        setShowPersonalizationConfigModal(null);
        if (showPersonalizationConfigModal?.onCancelCallback) showPersonalizationConfigModal.onCancelCallback();
    };

    const handleSavePersonalizedConfig = (newPersonalizedConfig: PersonalizationConfig) => {
        if (showPersonalizationConfigModal?.onSaveCallback) showPersonalizationConfigModal.onSaveCallback(newPersonalizedConfig);
        setShowPersonalizationConfigModal(null);
    };

    const [showModerationSettingModal, setShowModerationSettingModal] = useState<ModalState<ModerationConfig> | null>(null);
    const handleCancelModerationSettingModal = () => {
        setShowModerationSettingModal(null);
        if (showModerationSettingModal?.onCancelCallback) showModerationSettingModal.onCancelCallback();
    };

    const handleSaveModeration = (newModerationConfig: ModerationConfig) => {
        if (showModerationSettingModal?.onSaveCallback) showModerationSettingModal.onSaveCallback(newModerationConfig);
        setShowModerationSettingModal(null);
    };

    return (
        <ModalContext.Provider
            value={{
                setShowAccountSettingModal,
                // setShowApiBasedExtensionModal,
                setShowPersonalizationConfigModal,
                setShowModerationSettingModal,
                // setShowExternalDataToolModal,
                // setShowPricingModal: () => setShowPricingModal(true),
                // setShowAnnotationFullModal: () => setShowAnnotationFullModal(true),
                // setShowModelModal,
                // setShowExternalKnowledgeAPIModal,
                // setShowModelLoadBalancingModal,
                // setShowModelLoadBalancingEntryModal,
            }}
        >
            {children}
            {!!showAccountSettingModal && (
                <AccountSettingModal activeTab={showAccountSettingModal.payload} onCancel={handleCancelAccountSettingModal} />
            )}
            {/* <AccountSettingModal activeTab={showAccountSettingModal?.payload} onCancel={handleCancelAccountSettingModal} /> */}
            {!!showModerationSettingModal && (
                <ModerationSettingModal
                    data={showModerationSettingModal.payload}
                    onCancel={handleCancelModerationSettingModal}
                    onSave={handleSaveModeration}
                />
            )}
            {!!showPersonalizationConfigModal && (
                <PersonalizedConfigModal
                    data={showPersonalizationConfigModal.payload}
                    onCancel={handleCancelPersonalizedConfigModal}
                    onSave={handleSavePersonalizedConfig}
                />
            )}
        </ModalContext.Provider>
    );
};
