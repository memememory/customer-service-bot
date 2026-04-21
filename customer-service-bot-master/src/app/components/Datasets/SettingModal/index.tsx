import { useRef, useMemo } from 'react';
import { Button, Form, Modal, Input, Message } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';

import useRequest from '@/hooks/useRequest';
import { updateDataset } from '@/services/datasets';
import { DatasetInfo } from '@/types/datasets';

import './style.css';

const FormItem = Form.Item;
const TextArea = Input.TextArea;

type SettingModalProps = {
    visible: boolean;
    datasetInfo: DatasetInfo;
    onClose: () => void;
    onSuccess: (datasetInfo: DatasetInfo) => void;
};

const SettingModal = ({ visible, datasetInfo, onClose, onSuccess }: SettingModalProps) => {
    const { t } = useTranslation();

    const formRef = useRef(null);
    const formState = useMemo(() => ({
        name: datasetInfo.name,
        description: datasetInfo.description,
    }), [datasetInfo]);

    const { runAsync: submitUpdateDataset, loading } = useRequest(updateDataset);

    const onCloseModal = () => {
        onClose && onClose();
    };

    const onClickConfirm = () => {
        formRef.current.validate().then((values) => {
            const updateFields = {
                name: values.name,
                description: values.description,
            };
            submitUpdateDataset({
                id: datasetInfo.id,
                ...updateFields,
            }).then(() => {
                Message.success(t('common.api.actionSuccess'));
                onSuccess && onSuccess({
                    ...datasetInfo,
                    ...updateFields,
                });
                onCloseModal();
            });
        });
    };

    return (
        <Modal
            alignCenter={false}
            className="settings-modal"
            title={
                <div className="py-3">
                    <h3 className="text-base font-semibold leading-6 text-neutral-850">{t('datasetSettings.title')}</h3>
                </div>
            }
            visible={visible}
            onCancel={onCloseModal}
            autoFocus={false}
            focusLock={true}
            footer={null}
        >
            <Form
                ref={formRef}
                className="px-[60px]"
                layout="vertical"
                autoComplete="off"
                initialValues={formState}
            >
                <FormItem label={t('datasetSettings.form.name')} field='name' rules={[{ required: true, type: 'string', message: t('datasetSettings.form.nameError') }]}>
                    <Input
                        placeholder={t('datasetSettings.form.namePlaceholder')}
                    />
                </FormItem>
                <FormItem label={t('datasetSettings.form.desc')} field='description'>
                    <TextArea
                        style={{ minHeight: 64 }}
                        placeholder={t('datasetSettings.form.descPlaceholder')}
                    />
                </FormItem>
            </Form>
            <div className="flex items-center justify-end gap-x-4">
                <Button key="cancel" onClick={onCloseModal}>
                    {t('common.operation.cancel')}
                </Button>
                <Button key="submit" type="primary" loading={loading} onClick={onClickConfirm}>
                    {t('common.operation.save')}
                </Button>
            </div>
        </Modal>
    );
};

export default SettingModal;
