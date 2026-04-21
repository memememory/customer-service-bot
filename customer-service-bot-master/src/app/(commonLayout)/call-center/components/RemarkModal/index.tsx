'use client';

import { useState } from 'react';
import { Modal, Input, Message } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import { addRemark } from '@/services/callCenter';

const { TextArea } = Input;

interface RemarkModalProps {
    visible: boolean;
    recordId: string;
    groupId: string;
    teamId: string;
    onClose: () => void;
    onSuccess: () => void;
}

const RemarkModal = ({ visible, recordId, groupId, teamId, onClose, onSuccess }: RemarkModalProps) => {
    const { t } = useTranslation();
    const [remark, setRemark] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!remark.trim()) return;
        setLoading(true);
        try {
            await addRemark({ group_id: groupId, team_id: teamId, record_id: recordId, remark: remark.trim() });
            Message.success(t('callCenter.messages.remarkSuccess'));
            setRemark('');
            onSuccess();
            onClose();
        } catch {
            Message.error(t('callCenter.common.error'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={t('callCenter.callRecord.remark')}
            visible={visible}
            onCancel={onClose}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={t('callCenter.common.confirm')}
            cancelText={t('callCenter.common.cancel')}
            afterClose={() => setRemark('')}
        >
            <TextArea
                value={remark}
                onChange={setRemark}
                placeholder={t('callCenter.callRecord.remarkPlaceholder')}
                autoSize={{ minRows: 3, maxRows: 6 }}
            />
        </Modal>
    );
};

export default RemarkModal;
