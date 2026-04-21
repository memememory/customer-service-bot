'use client';
import type { FC } from 'react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ModalBox from '@/app/components/Widget/Modal';
import { Button } from '@arco-design/web-react';

export type IRenameModalProps = {
    isShow: boolean;
    saveLoading: boolean;
    name: string;
    onClose: () => void;
    onSave: (name: string) => void;
};

const RenameModal: FC<IRenameModalProps> = ({ isShow, saveLoading, name, onClose, onSave }) => {
    const { t } = useTranslation();
    const [tempName, setTempName] = useState(name);

    return (
        <ModalBox
            alignCenter={false}
            title={t('common.chat.renameConversation')}
            visible={isShow}
            onCancel={onClose}
            onConfirm={() => onSave(tempName)}
            confirmLoading={saveLoading}
        >
            <div className={'mt-6 font-medium text-sm leading-[21px] text-gray-900'}>{t('common.chat.conversationName')}</div>
            <input
                className="w-full h-10 px-3 mt-2 mb-4 rounded-lg box-border text-sm leading-10 bg-gray-100"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder={t('common.chat.conversationNamePlaceholder') || ''}
            />

            {/* <div className="mt-10 flex justify-end">
                <Button className="mr-2 flex-shrink-0" onClick={onClose}>
                    {t('common.operation.cancel')}
                </Button>
                <Button type="primary" className="flex-shrink-0" onClick={() => onSave(tempName)} loading={saveLoading}>
                    {t('common.operation.save')}
                </Button>
            </div> */}
        </ModalBox>
    );
};
export default React.memo(RenameModal);
