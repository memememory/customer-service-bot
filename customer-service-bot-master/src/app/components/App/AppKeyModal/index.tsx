'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBoolean } from 'ahooks';
import { Button, Message, Modal, Table, TableColumnProps } from '@arco-design/web-react';
import { formatLocaleTime } from '@/utils/dayjs';
import ModalBox from '@/app/components/Widget/Modal';
import CopyBtn from '@/app/components/Widget/CopyBtn';
import DeleteBtn from '@/app/components/Widget/DeleteButton';

import useRequest from '@/hooks/useRequest';
import { createAppKey, fetchAppKeyList, deleteAppKey } from '@/services/app';

type AppDuplicateModalProps = {
    visible: boolean;
    appId: string;
    // onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const AppDuplicateModal = ({ visible, appId, onClose }: AppDuplicateModalProps) => {
    const { t } = useTranslation();

    const [newApiKey, setNewApiKey] = useState('');
    const [newKeyModalVisible, { setTrue: showNewAppKeyModal, setFalse: hideNewAppKeyModal }] = useBoolean(false);

    const { runAsync: submitCreateKey, loading: createLoading } = useRequest(createAppKey);
    const {
        data,
        runAsync: getAppKeyList,
        loading,
    } = useRequest(fetchAppKeyList, {
        defaultParams: [{ appId, page: 1, pageSize: 10 }],
        manual: false,
    });

    const onCloseModal = () => {
        onClose && onClose();
    };

    const onSubmitCreate = () => {
        submitCreateKey(appId).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            // onSuccess && onSuccess(res);
            setNewApiKey(res.api_key);
            showNewAppKeyModal();
            getAppKeyList({ appId, page: 1, pageSize: 10 });
        });
    };

    const onDelete = (apiKey: string) => {
        Modal.confirm({
            title: t('appApi.actionMsg.deleteConfirmTitle'),
            content: t('appApi.actionMsg.deleteConfirmTips'),
            okText: t('common.operation.ok'),
            cancelText: t('common.operation.cancel'),
            okButtonProps: { status: 'danger' },
            onOk: () => {
                return deleteAppKey(apiKey).then(() => {
                    Message.success(t('common.api.actionSuccess'));
                    getAppKeyList({ appId, page: 1, pageSize: 10 });
                });
            },
        });
    };

    const columns: TableColumnProps[] = [
        {
            title: t('appApi.apiKeyModal.secretKey'),
            dataIndex: 'api_key',
            width: 240,
            render: (text) => {
                if (!text) return '';
                const start = text.slice(0, 5);
                const end = text.slice(-15);
                return (
                    <span className="tracking-wider">
                        {start}...{end}
                    </span>
                );
            },
        },
        {
            title: t('appApi.apiKeyModal.created'),
            dataIndex: 'created_time',
            width: 200,
            render: (text, record, index) => formatLocaleTime(text),
        },
        {
            title: t('appApi.apiKeyModal.lastUsed'),
            dataIndex: 'updated_time',
            width: 200,
            render: (text, record, index) => formatLocaleTime(text),
        },
        {
            title: '',
            dataIndex: 'action',
            width: 120,
            render: (text, record, index) => (
                <div className="flex items-center justify-end gap-x-1">
                    <CopyBtn
                        className="w-6 h-6 hover:bg-gray-200 rounded"
                        iconClassName="fill-gray-550 hover:fill-gray-550"
                        value={record.api_key}
                        copiedIcon={false}
                    />
                    <DeleteBtn onClick={() => onDelete(record.api_key)} />
                </div>
            ),
        },
    ];

    return (
        <>
            <ModalBox
                visible={visible}
                style={{ width: 800 }}
                title={t('appApi.apiKeyModal.apiSecretKey')}
                description={t('appApi.apiKeyModal.apiSecretKeyTips')}
                onCancel={onCloseModal}
                cancelText={t('common.operation.cancel')}
                okText={t('common.operation.confirm')}
                footer={null}
            >
                {data?.length > 0 && (
                    <Table
                        className="mt-4"
                        rowKey="api_key"
                        size="small"
                        border={false}
                        loading={loading}
                        columns={columns}
                        data={data}
                        pagination={false}
                    />
                )}
                <div className="mt-4">
                    <Button type="outline" className="rounded-lg" onClick={onSubmitCreate} loading={createLoading}>
                        {t('appApi.apiKeyModal.createNewSecretKey')}
                    </Button>
                </div>
            </ModalBox>
            <ModalBox
                visible={newKeyModalVisible}
                style={{ width: 500 }}
                title={t('appApi.apiKeyModal.apiSecretKey')}
                description={t('appApi.apiKeyModal.generateTips')}
                onCancel={hideNewAppKeyModal}
                cancelText={t('common.operation.confirm')}
                okText={t('common.operation.confirm')}
                footer={null}
            >
                <div className="flex items-center justify-between mt-4 px-3 py-2 bg-gray-75 rounded-lg">
                    <div className="grow ">{newApiKey}</div>
                    <CopyBtn
                        className="w-6 h-6 ml-2 hover:bg-gray-200 rounded"
                        iconClassName="fill-gray-550 hover:fill-gray-550"
                        value={newApiKey}
                        copiedIcon={false}
                    />
                </div>
                <div className="mt-4 flex justify-end">
                    <Button className="rounded-lg" onClick={hideNewAppKeyModal}>
                        {t('common.operation.confirm')}
                    </Button>
                </div>
            </ModalBox>
        </>
    );
};

export default AppDuplicateModal;
