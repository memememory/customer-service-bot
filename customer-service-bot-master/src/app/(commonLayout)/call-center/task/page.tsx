'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Table, Input, Button, Modal, Message, Dropdown, Menu } from '@arco-design/web-react';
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
    searchCallTask,
} from '@/services/callCenter';
import { formatTaskProgress } from '@/utils/callCenter';
import type { CallTaskInfo, TaskStatus } from '@/types/callCenter';

const PAGE_SIZE = 20;

const TaskListPage = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const { taskList, taskTotal, taskLoading, taskPage, taskStats, fetchTaskList, setTaskPage } = useCallCenterStore();

    const [formVisible, setFormVisible] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchResults, setSearchResults] = useState<CallTaskInfo[] | null>(null);
    const [searchTotal, setSearchTotal] = useState(0);

    const groupId = typeof window !== 'undefined' ? localStorage.getItem('group_id') || '' : '';
    const teamId = typeof window !== 'undefined' ? localStorage.getItem('team_id') || '' : '';

    const loadList = useCallback(
        (page: number) => {
            const offset = (page - 1) * PAGE_SIZE;
            fetchTaskList(teamId, groupId, PAGE_SIZE, offset);
        },
        [teamId, groupId, fetchTaskList],
    );

    useEffect(() => { loadList(taskPage); }, [taskPage, loadList]);

    const handleSearch = async (value: string) => {
        if (!value.trim()) { setSearchResults(null); return; }
        try {
            const res = await searchCallTask({
                team_id: teamId, group_id: groupId, call_task_type: 'task',
                key_word: value.trim(), limit: PAGE_SIZE, offset: 0,
            });
            setSearchResults(res.list || []);
            setSearchTotal(res.total || 0);
        } catch { Message.error(t('callCenter.common.error')); }
    };

    const handleAction = async (action: string, record: CallTaskInfo) => {
        try {
            switch (action) {
                case 'start': await startCallTask({ id: record.id }); break;
                case 'pause': await pauseCallTask({ id: record.id }); break;
                case 'resume': await resumeCallTask({ id: record.id }); break;
                case 'terminate':
                    Modal.confirm({
                        title: t('callCenter.common.confirm'), content: t('callCenter.task.terminateConfirm'),
                        onOk: async () => { try { await terminateCallTask({ id: record.id }); Message.success(t('callCenter.common.success')); loadList(taskPage); } catch { Message.error(t('callCenter.common.error')); } },
                    }); return;
                case 'delete':
                    Modal.confirm({
                        title: t('callCenter.common.confirm'), content: t('callCenter.common.deleteConfirm'),
                        onOk: async () => { try { await deleteCallTask({ id: record.id }); Message.success(t('callCenter.messages.deleteSuccess')); loadList(taskPage); } catch { Message.error(t('callCenter.common.error')); } },
                    }); return;
                default: return;
            }
            Message.success(t('callCenter.common.success'));
            loadList(taskPage);
        } catch { Message.error(t('callCenter.common.error')); }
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
        const commonBtns = (
            <>
                <Button type="text" size="small" onClick={() => router.push(`/call-center/task/records?taskId=${record.id}`)}>{t('callCenter.task.callList')}</Button>
                <Button type="text" size="small" onClick={() => router.push(`/call-center/task/cruise?taskId=${record.id}`)}>{t('callCenter.task.humanCruise')}</Button>
            </>
        );
        switch (record.status) {
            case 'pending':
                return <div className="flex items-center gap-1"><Button type="text" size="small" onClick={() => handleAction('start', record)}>{t('callCenter.task.start')}</Button>{commonBtns}</div>;
            case 'running':
                return <div className="flex items-center gap-1"><Button type="text" size="small" onClick={() => handleAction('pause', record)}>{t('callCenter.task.pause')}</Button><Button type="text" size="small" status="danger" onClick={() => handleAction('terminate', record)}>{t('callCenter.task.terminate')}</Button>{commonBtns}</div>;
            case 'paused':
                return <div className="flex items-center gap-1"><Button type="text" size="small" onClick={() => handleAction('resume', record)}>{t('callCenter.task.resume')}</Button><Button type="text" size="small" status="danger" onClick={() => handleAction('terminate', record)}>{t('callCenter.task.terminate')}</Button>{commonBtns}</div>;
            default:
                return <div className="flex items-center gap-1">{commonBtns}<Dropdown droplist={<Menu onClickMenuItem={(key) => handleAction(key, record)}><Menu.Item key="view">{t('callCenter.task.view')}</Menu.Item><Menu.Item key="delete">{t('callCenter.task.delete')}</Menu.Item></Menu>}><Button type="text" size="small">{t('callCenter.task.more')}</Button></Dropdown></div>;
        }
    };

    const columns: ColumnProps<CallTaskInfo>[] = [
        { title: t('callCenter.task.columns.name'), dataIndex: 'task_name', render: (_, r) => <span className="text-blue-500 cursor-pointer">{r.task_name}</span> },
        { title: t('callCenter.task.columns.agent'), dataIndex: 'bot_name' },
        { title: t('callCenter.task.columns.creator'), dataIndex: 'created_by_name' },
        { title: t('callCenter.task.columns.createdTime'), dataIndex: 'created_time', render: (val: string) => val ? val.replace('T', ' ').replace(/\+.*$/, '') : '-' },
        { title: t('callCenter.task.columns.strategy'), dataIndex: 'call_task_type_label' },
        { title: t('callCenter.task.columns.progress'), dataIndex: 'progress', render: (_, r) => formatTaskProgress(r.success_count, r.total_count) },
        { title: t('callCenter.task.columns.status'), dataIndex: 'status', render: (_, r) => <TaskStatusTag status={r.status} /> },
        { title: t('callCenter.task.columns.actions'), dataIndex: 'actions', width: 300, render: (_, r) => renderActions(r) },
    ];

    const displayList = searchResults !== null ? searchResults : taskList;
    const displayTotal = searchResults !== null ? searchTotal : taskTotal;

    return (
        <div className="p-4 h-full overflow-auto bg-gray-50 rounded-lg">
            <TabNav activeTab="task" />
            <StatCards items={statItems} />
            <div className="flex items-center justify-between mb-4">
                <Input.Search
                    placeholder={t('callCenter.task.searchPlaceholder')}
                    style={{ width: 300 }}
                    onSearch={handleSearch}
                    onChange={(value) => { setSearchKeyword(value); if (!value) setSearchResults(null); }}
                    value={searchKeyword}
                    allowClear
                />
                <Button type="primary" icon={<IconPlus />} onClick={() => { setFormMode('create'); setFormVisible(true); }}>
                    {t('callCenter.task.create')}
                </Button>
            </div>
            <Table columns={columns} data={displayList} rowKey="id" loading={taskLoading}
                pagination={{ total: displayTotal, current: taskPage, pageSize: PAGE_SIZE, onChange: (p) => { setTaskPage(p); if (!searchResults) loadList(p); }, showTotal: true }} />
            <MultiStepForm visible={formVisible} mode={formMode} callTaskType="task" onClose={() => setFormVisible(false)} onSuccess={() => { setSearchResults(null); setSearchKeyword(''); loadList(taskPage); }} />
        </div>
    );
};

export default TaskListPage;
