'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Message } from '@arco-design/web-react';
import ModalBox from '@/app/components/Widget/Modal';

import useRequest from '@/hooks/useRequest';
import { copyApp } from '@/services/app';
import { AppInfo } from '@/types/app';

import IconRobot from '@/assets/icons/robot.svg';

type AppDuplicateModalProps = {
    visible: boolean;
    appInfo: AppInfo;
    onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const AppDuplicateModal = ({ visible, appInfo, onSuccess, onClose }: AppDuplicateModalProps) => {
    const { t } = useTranslation();

    const { runAsync: submitCopyApp, loading } = useRequest(copyApp);

    const [formState, setFormState] = useState({
        name: appInfo.name || '',
    });

    const onCloseModal = () => {
        onClose && onClose();
    };

    const onSubmitForm = () => {
        if (!formState.name.trim()) {
            Message.error(t('app.newApp.nameRequired'));
            return;
        }
        submitCopyApp({
            id: appInfo.id,
            ...formState,
            group_id: appInfo.group_id,
        }).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            onSuccess && onSuccess(res);
            onCloseModal();
        });
    };

    return (
        <ModalBox
            alignCenter={false}
            title={t('app.duplicateTitle')}
            visible={visible}
            confirmLoading={loading}
            onCancel={onCloseModal}
            onConfirm={onSubmitForm}
            cancelText={t('common.operation.cancel')}
            okText={t('common.operation.confirm')}
        >
            <div className="py-6 space-y-6">
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                            {t('app.newApp.captionName')}
                        </label>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex w-8 h-8 mr-[10px] items-center justify-center bg-blue-50 rounded">
                            <IconRobot className="w-6 h-6 shrink-0 fill-primary-600" />
                        </div>
                        <Input
                            id="iconAndName"
                            placeholder={t('app.newApp.appNamePlaceholder')}
                            value={formState.name}
                            onChange={(val) => {
                                setFormState({
                                    ...formState,
                                    name: val,
                                });
                            }}
                        />
                    </div>
                </div>
            </div>
        </ModalBox>
    );
};

export default AppDuplicateModal;
