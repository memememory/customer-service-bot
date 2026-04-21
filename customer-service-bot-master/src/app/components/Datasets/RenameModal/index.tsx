import { useEffect, useState } from 'react';
import { Button, Modal, Input } from '@arco-design/web-react';

import './style.css';
import { useTranslation } from 'react-i18next';

type RenameModalProps = {
    visible: boolean;
    modalTitle: string;
    fieldLabel: string;
    oldName: string;
    onClose?: () => void;
    onConfirm?: (newName: string) => void;
};

const RenameModal = ({ visible, modalTitle, oldName, fieldLabel, onClose, onConfirm }: RenameModalProps) => {
    const { t } = useTranslation()
    const [newName, setNewName] = useState(''); // 新名称

    const onConfirmRename = () => {
        onConfirm && onConfirm(newName);
    };

    const onCloseModal = () => {
        onClose && onClose();
    };

    useEffect(() => {
        if (visible) {
            setNewName(oldName);
        }
    }, [visible, oldName]);

    return (
        <Modal
            alignCenter={false}
            className="rename-modal"
            title={
                <div className="py-3">
                    <h3 className="text-base font-semibold leading-6 text-neutral-850">{modalTitle}</h3>
                </div>
            }
            visible={visible}
            onCancel={onCloseModal}
            autoFocus={false}
            focusLock={true}
            footer={null}
        >
            <div className="px-9 pb-6">
                <label htmlFor="datasetName" className="text-sm font-medium leading-6 text-neutral-850 cursor-pointer">
                    {fieldLabel}
                </label>
                <Input
                    id="datasetName"
                    value={newName}
                    className="mt-1"
                    placeholder={t('common.placeholder.input')}
                    onChange={setNewName}
                />
            </div>
            <div className="flex items-center justify-end gap-x-4">
                <Button key="cancel" onClick={onCloseModal}>
                    {t('common.operation.cancel')}
                </Button>
                <Button key="submit" type="primary" onClick={onConfirmRename}>
                    {t('common.operation.save')}
                </Button>
            </div>
        </Modal>
    );
};

export default RenameModal;
