'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Table, Input, Button, Modal, Message } from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';
import type { ColumnProps } from '@arco-design/web-react/es/Table';
import TabNav from '../components/TabNav';
import MultiStepForm from '../components/MultiStepForm';
import { useCallCenterStore } from '@/stores/callCenter';
import { searchCallTask, deleteCallTask, getCallTaskDetail } from '@/services/callCenter';
import type { CallTaskInfo } from '@/types/callCenter';

const PAGE_SIZE = 20;

const StrategyListPage = () => {
    const { t } = useTranslation();
    const {
        strategyList,
        strategyTotal,
        strategyLoading,
        strategyPage,
        fetchStrategyList,
        setStrategyPage,
    } = useCallCenterStore();

    const [formVisible, setFormVisible] = useState(false);
    const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
    const [editData, setEditData] = useState<Partial<CallTaskInfo> | undefined>();
    const [searchKeyword, setSearchKeyword] = useState('');
    const [searchResults, setSearchResults] = useState<CallTaskInfo[] | null>(null);
    const [searchTotal, setSearchTotal] = useState(0);

    const groupId = typeof window !== 'undefined' ? localStorage.getItem('group_id') || '' : '';
    const teamId = typeof window !== 'undefined' ? localStorage.getItem('team_id') || '' : '';

    const loadList = useCallback(
        (page: number) => {
            const offset = (page - 1) * PAGE_SIZE;
            fetchStrategyList(teamId, groupId, PAGE_SIZE, offset);
        },
        [teamId, groupId, fetchStrategyList],
    );

    useEffect(() => {
        loadList(strategyPage);
    }, [strategyPage, loadList]);

    const handleSearch = async (value: string) => {
        setSearchKeyword(value);
        if (!value.trim()) {
            setSearchResults(null);
            return;
        }
        try {
            const res = await searchCallTask({
                team_id: teamId,
                group_id: groupId,
                call_task_type: 'strategy',
                key_word: value.trim(),
                limit: PAGE_SIZE,
                offset: 0,
            });
            setSearchResults(res.list || []);
            setSearchTotal(res.total || 0);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleCreate = () => {
        setFormMode('create');
        setEditData(undefined);
        setFormVisible(true);
    };

    const handleEdit = async (record: CallTaskInfo) => {
        try {
            const detail = await getCallTaskDetail({ id: record.id });
            setFormMode('edit');
            setEditData(detail);
            setFormVisible(true);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleDelete = (record: CallTaskInfo) => {
        Modal.confirm({
            title: t('callCenter.common.confirm'),
            content: t('callCenter.common.deleteConfirm'),
            onOk: async () => {
                try {
                    await deleteCallTask({ id: record.id });
                    Message.success(t('callCenter.messages.deleteSuccess'));
                    loadList(strategyPage);
                } catch {
                    Message.error(t('callCenter.common.error'));
                }
            },
        });
    };

    const handleFormSuccess = () => {
        setSearchResults(null);
        setSearchKeyword('');
        loadList(strategyPage);
    };

    const columns: ColumnProps<CallTaskInfo>[] = [
        {
            title: t('callCenter.strategy.columns.name'),
            dataIndex: 'task_name',
            render: (_, record) => (
                <span className="text-blue-500 cursor-pointer">{record.task_name}</span>
            ),
        },
        {
            title: t('callCenter.strategy.columns.callType'),
            dataIndex: 'task_type_label',
        },
        {
            title: t('callCenter.strategy.columns.agent'),
            dataIndex: 'bot_name',
        },
        {
            title: t('callCenter.strategy.columns.taskCount'),
            dataIndex: 'total_count',
        },
        {
            title: t('callCenter.strategy.columns.concurrency'),
            dataIndex: 'line_config',
            render: (_, record) => {
                const lines = record.line_config?.lines || [];
                return lines.reduce((sum, l) => sum + (l.quota || 0), 0);
            },
        },
        {
            title: t('callCenter.strategy.columns.creator'),
            dataIndex: 'created_by_name',
        },
        {
            title: t('callCenter.strategy.columns.createdTime'),
            dataIndex: 'created_time',
        },
        {
            title: t('callCenter.strategy.columns.actions'),
            dataIndex: 'actions',
            width: 160,
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    <Button type="text" size="small" onClick={() => handleEdit(record)}>
                        {t('callCenter.strategy.edit')}
                    </Button>
                    <Button type="text" size="small" status="danger" onClick={() => handleDelete(record)}>
                        {t('callCenter.strategy.delete')}
                    </Button>
                </div>
            ),
        },
    ];

    const displayList = searchResults !== null ? searchResults : strategyList;
    const displayTotal = searchResults !== null ? searchTotal : strategyTotal;

    return (
        <div className="p-4 h-full overflow-auto bg-gray-50 rounded-lg">
            <TabNav activeTab="strategy" />

            <div className="flex items-center justify-between mb-4">
                <Input.Search
                    placeholder={t('callCenter.strategy.searchPlaceholder')}
                    style={{ width: 300 }}
                    onSearch={handleSearch}
                    onChange={(value) => {
                        if (!value) {
                            setSearchResults(null);
                            setSearchKeyword('');
                        }
                    }}
                    value={searchKeyword}
                    allowClear
                />
                <Button type="primary" icon={<IconPlus />} onClick={handleCreate}>
                    {t('callCenter.strategy.create')}
                </Button>
            </div>

            <Table
                columns={columns}
                data={displayList}
                rowKey="id"
                loading={strategyLoading}
                pagination={{
                    total: displayTotal,
                    current: strategyPage,
                    pageSize: PAGE_SIZE,
                    onChange: (page) => {
                        setStrategyPage(page);
                        if (searchResults === null) {
                            loadList(page);
                        }
                    },
                    showTotal: true,
                }}
            />

            <MultiStepForm
                visible={formVisible}
                mode={formMode}
                callTaskType="strategy"
                initialData={editData}
                onClose={() => setFormVisible(false)}
                onSuccess={handleFormSuccess}
            />
        </div>
    );
};

export default StrategyListPage;
