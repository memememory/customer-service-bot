'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Table, Input, Button, Select, Modal, Message, Dropdown, Menu } from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';
import type { ColumnProps } from '@arco-design/web-react/es/Table';
import TabNav from '../components/TabNav';
import StatCards from '../components/StatCards';
import MultiStepForm from '../components/MultiStepForm';
import TaskStatusTag from '../components/TaskStatusTag';
import { useCallCenterStore } from '@/stores/callCenter';
import {
    startCallTask,
    pauseCallTask,
    resumeCallTask,
    terminateCallTask,
    deleteCallTask,
} from '@/services/callCenter';
import { formatTaskProgress } from '@/utils/callCenter';
import type { CallTaskInfo, TaskStatus } from '@/types/callCenter';

const PAGE_SIZE = 20;

const TaskListPage = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const {
        taskList,
        taskTotal,
        taskLoading,
        taskPage,
        taskStats,
        fetchTaskList,
        setTaskPage,
    } = useCallCenterStore();

    const [formVisible, setFormVisible] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [filterStatus, setFilterStatus] = useState<string | undefined>();
    const [filterAgent, setFilterAgent] = useState<string | undefined>();
    const [filterCreator, setFilterCreator] = useState<string | undefined>();
    const [filterStrategy, setFilterStrategy] = useState<string | undefined>();

    const groupId = typeof window !== 'undefined' ? localStorage.getItem('group_id') || '' : '';
    const teamId = typeof window !== 'undefined' ? localStorage.getItem('team_id') || '' : '';

    const loadList = useCallback(
        (page: number) => {
            const offset = (page - 1) * PAGE_SIZE;
            fetchTaskList(teamId, groupId, PAGE_SIZE, offset);
        },
        [teamId, groupId, fetchTaskList],
    );

    useEffect(() => {
        loadList(taskPage);
    }, [taskPage, loadList]);

    const handleCreate = () => {
        setFormMode('create');
        setFormVisible(true);
    };

    const handleFormSuccess = () => {
        loadList(taskPage);
    };

    const handleAction = async (action: string, record: CallTaskInfo) => {
        try {
            switch (action) {
                case 'start':
                    await startCallTask({ id: record.id });
                    break;
                case 'pause':
                    await pauseCallTask({ id: record.id });
                    break;
                case 'resume':
                    await resumeCallTask({ id: record.id });
                    break;
                case 'terminate':
                    Modal.confirm({
                        title: t('callCenter.common.confirm'),
                        content: t('callCenter.task.terminateConfirm'),
                        onOk: async () => {
                            try {
                                await terminateCallTask({ id: record.id });
                                Message.success(t('callCenter.common.success'));
                                loadList(taskPage);
                            } catch {
                                Message.error(t('callCenter.common.error'));
                            }
                        },
                    });
                    return;
                case 'delete':
                    Modal.confirm({
                        title: t('callCenter.common.confirm'),
                        content: t('callCenter.common.deleteConfirm'),
                        onOk: async () => {
                            try {
                                await deleteCallTask({ id: record.id });
                                Message.success(t('callCenter.messages.deleteSuccess'));
                                loadList(taskPage);
                            } catch {
                                Message.error(t('callCenter.common.error'));
                            }
                        },
                    });
                    return;
                default:
                    return;
            }
            Message.success(t('callCenter.common.success'));
            loadList(taskPage);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const statItems = [
        { label: t('callCenter.task.stats.total'), value: taskStats.total || 0, color: '#165DFF' },
        { label: t('callCenter.task.stats.running'), value: taskStats.running || 0, color: '#14C9C9' },
        { label: t('callCenter.task.stats.pending'), value: taskStats.pending || 0, color: '#FF7D00' },
        { label: t('callCenter.task.stats.paused'), value: taskStats.paused || 0, color: '#F7BA1E' },
        { label: t('callCenter.task.stats.completed'), value: taskStats.completed || 0, color: '#00B42A' },
        { label: t('callCenter.task.stats.terminated'), value: taskStats.terminated || 0, color: '#86909C' },
    ];

    const renderActions = (record: CallTaskInfo) => {
        const status = record.status;
        const commonBtns = (
            <>
                <Button
                    type="text"
                    size="small"
                    onClick={() => router.push(`/call-center/task/${record.id}/records`)}
                >
                    {t('callCenter.task.callList')}
                </Button>
                <Button
                    type="text"
                    size="small"
                    onClick={() => router.push(`/call-center/task/${record.id}/cruise`)}
                >
                    {t('callCenter.task.humanCruise')}
                </Button>
            </>
        );

        switch (status) {
            case 'pending':
                return (
                    <div className="flex items-center gap-1">
                        <Button type="text" size="small" onClick={() => handleAction('start', record)}>
                            {t('callCenter.task.start')}
                        </Button>
                        {commonBtns}
                    </div>
                );
            case 'running':
                return (
                    <div className="flex items-center gap-1">
                        <Button type="text" size="small" onClick={() => handleAction('pause', record)}>
                            {t('callCenter.task.pause')}
                        </Button>
                        <Button type="text" size="small" status="danger" onClick={() => handleAction('terminate', record)}>
                            {t('callCenter.task.terminate')}
                        </Button>
                        {commonBtns}
                    </div>
                );
            case 'paused':
                return (
                    <div className="flex items-center gap-1">
                        <Button type="text" size="small" onClick={() => handleAction('resume', record)}>
                            {t('callCenter.task.resume')}
                        </Button>
                        <Button type="text" size="small" status="danger" onClick={() => handleAction('terminate', record)}>
                            {t('callCenter.task.terminate')}
                        </Button>
                        {commonBtns}
                    </div>
                );
            default:
                return (
                    <div className="flex items-center gap-1">
                        {commonBtns}
                        <Dropdown
                            droplist={
                                <Menu onClickMenuItem={(key) => handleAction(key, record)}>
                                    <Menu.Item key="view">{t('callCenter.task.view')}</Menu.Item>
                                    <Menu.Item key="delete">{t('callCenter.task.delete')}</Menu.Item>
                                </Menu>
                            }
                        >
                            <Button type="text" size="small">
                                {t('callCenter.task.more')}
                            </Button>
                        </Dropdown>
                    </div>
                );
        }
    };

    const columns: ColumnProps<CallTaskInfo>[] = [
        {
            title: t('callCenter.task.columns.name'),
            dataIndex: 'task_name',
            render: (_, record) => (
                <span className="text-blue-500 cursor-pointer">{record.task_name}</span>
            ),
        },
        {
            title: t('callCenter.task.columns.agent'),
            dataIndex: 'bot_name',
        },
        {
            title: t('callCenter.task.columns.creator'),
            dataIndex: 'created_by_name',
        },
        {
            title: t('callCenter.task.columns.createdTime'),
            dataIndex: 'created_time',
        },
        {
            title: t('callCenter.task.columns.strategy'),
            dataIndex: 'call_task_type_label',
        },
        {
            title: t('callCenter.task.columns.progress'),
            dataIndex: 'progress',
            render: (_, record) => formatTaskProgress(record.success_count, record.total_count),
        },
        {
            title: t('callCenter.task.columns.status'),
            dataIndex: 'status',
            render: (_, record) => <TaskStatusTag status={record.status} />,
        },
        {
            title: t('callCenter.task.columns.actions'),
            dataIndex: 'actions',
            width: 300,
            render: (_, record) => renderActions(record),
        },
    ];

    const statusOptions: TaskStatus[] = ['pending', 'running', 'paused', 'completed', 'failed', 'partial', 'terminated'];

    return (
        <div className="p-4 h-full overflow-auto bg-gray-50 rounded-lg">
            <TabNav activeTab="task" />

            <StatCards items={statItems} />

            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
                <div className="flex items-center gap-3 flex-wrap">
                    <Input
                        placeholder={t('callCenter.task.searchPlaceholder')}
                        style={{ width: 200 }}
                        value={searchKeyword}
                        onChange={setSearchKeyword}
                        allowClear
                    />
                    <Select
                        placeholder={t('callCenter.task.filterStatus')}
                        style={{ width: 150 }}
                        value={filterStatus}
                        onChange={setFilterStatus}
                        allowClear
                    >
                        {statusOptions.map((s) => (
                            <Select.Option key={s} value={s}>
                                {t(`callCenter.taskStatus.${s}`)}
                            </Select.Option>
                        ))}
                    </Select>
                    <Select
                        placeholder={t('callCenter.task.filterAgent')}
                        style={{ width: 150 }}
                        value={filterAgent}
                        onChange={setFilterAgent}
                        allowClear
                    />
                    <Select
                        placeholder={t('callCenter.task.filterCreator')}
                        style={{ width: 150 }}
                        value={filterCreator}
                        onChange={setFilterCreator}
                        allowClear
                    />
                    <Select
                        placeholder={t('callCenter.task.filterStrategy')}
                        style={{ width: 150 }}
                        value={filterStrategy}
                        onChange={setFilterStrategy}
                        allowClear
                    />
                </div>
                <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
                    {t('callCenter.task.create')}
                </Button>
            </div>

            <Table
                columns={columns}
                data={taskList}
                rowKey="id"
                loading={taskLoading}
                pagination={{
                    total: taskTotal,
                    current: taskPage,
                    pageSize: PAGE_SIZE,
                    onChange: (page) => {
                        setTaskPage(page);
                        loadList(page);
                    },
                    showTotal: true,
                }}
            />

            <MultiStepForm
                visible={formVisible}
                mode={formMode}
                callTaskType="task"
                onClose={() => setFormVisible(false)}
                onSuccess={handleFormSuccess}
            />
        </div>
    );
};

export default TaskListPage;
