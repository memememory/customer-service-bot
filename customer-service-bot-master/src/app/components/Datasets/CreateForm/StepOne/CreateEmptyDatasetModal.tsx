import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Button, Modal, Input } from '@arco-design/web-react';

import useRequest from '@/hooks/useRequest';
import { createDataset } from '@/services/datasets';

import './style.css';

const CreateEmptyDatasetModal = ({ visible, onClose }: { visible: boolean; onClose?: () => void }) => {
    const { t } = useTranslation();
    const router = useRouter();

    const [datasetName, setDatasetName] = useState(''); // 知识库名称
    const { runAsync: submitEmptyDataset } = useRequest(createDataset);

    const onConfirmCreateDataset = () => {
        submitEmptyDataset({
            name: datasetName,
        }).then((res) => {
            onClose && onClose();
            router.push(`/datasets`);
        });
    };

    const onCloseModal = () => {
        onClose && onClose();
    };

    return (
        <Modal
            alignCenter={false}
            className="create-dataset-modal"
            title={
                <div className="py-3">
                    <h3 className="text-base font-semibold leading-6 text-neutral-850">{t('datasetCreation.stepOne.modal.title')}</h3>
                    <p className="text-xs leading-5 text-gray-550">
                        {t('datasetCreation.stepOne.modal.tip')}
                    </p>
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
                    {t('datasetCreation.stepOne.modal.input')}
                </label>
                <Input
                    id="datasetName"
                    value={datasetName}
                    className="mt-1"
                    placeholder={t('datasetCreation.stepOne.modal.placeholder')}
                    onChange={setDatasetName}
                />
            </div>
            <div className="flex items-center justify-end gap-x-4">
                <Button key="cancel" onClick={onCloseModal}>
                    {t('datasetCreation.stepOne.modal.cancelButton')}
                </Button>
                <Button key="submit" type="primary" onClick={onConfirmCreateDataset}>
                    {t('datasetCreation.stepOne.modal.confirmButton')}
                </Button>
            </div>
        </Modal>
    );
};

export default CreateEmptyDatasetModal;
