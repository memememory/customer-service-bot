'use client';

import { Tag } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import type { TaskStatus } from '@/types/callCenter';

const statusColorMap: Record<TaskStatus, string> = {
    pending: 'orangered',
    running: 'blue',
    paused: 'orange',
    completed: 'green',
    failed: 'red',
    partial: 'gold',
    terminated: 'gray',
};

interface TaskStatusTagProps {
    status: TaskStatus;
}

const TaskStatusTag = ({ status }: TaskStatusTagProps) => {
    const { t } = useTranslation();
    return (
        <Tag color={statusColorMap[status] || 'gray'} size="small">
            {t(`callCenter.taskStatus.${status}`)}
        </Tag>
    );
};

export default TaskStatusTag;
