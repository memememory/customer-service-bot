'use client';

import { Tag } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import type { CallRecordStatus } from '@/types/callCenter';

const statusColorMap: Record<CallRecordStatus, string> = {
    pending: 'orangered',
    calling: 'blue',
    answered: 'green',
    ended: 'gray',
    unanswered: 'orange',
    voicemail: 'purple',
    failed: 'red',
};

interface CallStatusTagProps {
    status: CallRecordStatus;
}

const CallStatusTag = ({ status }: CallStatusTagProps) => {
    const { t } = useTranslation();
    return (
        <Tag color={statusColorMap[status] || 'gray'} size="small">
            {t(`callCenter.callRecordStatus.${status}`)}
        </Tag>
    );
};

export default CallStatusTag;
