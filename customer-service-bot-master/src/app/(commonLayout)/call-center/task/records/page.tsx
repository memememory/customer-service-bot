'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter, useSearchParams } from 'next/navigation';
import { Table, Input, Button, Select, Modal, Message, DatePicker } from '@arco-design/web-react';
import type { ColumnProps } from '@arco-design/web-react/es/Table';
import StatCards from '../../components/StatCards';
import CallStatusTag from '../../components/CallStatusTag';
import TaskStatusTag from '../../components/TaskStatusTag';
import ColumnSettings from '../../components/ColumnSettings';
import RemarkModal from '../../components/RemarkModal';
import { useCallCenterStore } from '@/stores/callCenter';
import {
    getCallTaskDetail,
    recallRecord,
    batchRecall,
    resumeCallTask,
    startCallTask,
} from '@/services/callCenter';
import { updateSortState, sortStateToParams } from '@/utils/callCenter';
import type { SortState } from '@/utils/callCenter';
import type { CallTaskInfo, CallRecordItem, CallRecordStatus } from '@/types/callCenter';

const PAGE_SIZE = 50;

const defaultSortState: SortState = {
    call_duration: 0,
    call_start_time: 0,
    recall_reservation_time: 0,
    phone_number: 0,
};

const allColumnKeys = [
    'customer_phone', 'customer_name', 'status', 'fail_reason',
    'call_duration', 'call_start_time', 'summary_content', 'remarks', 'actions',
];

const CallRecordsPage = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    const taskId = searchParams.get('taskId') || '';

    const {
        recordList,
        recordTotal,
        recordLoading,
        recordPage,
        recordStats,
        fetchRecordList,
        setRecordPage,
    } = useCallCenterStore();

    const [taskInfo, setTaskInfo] = useState<CallTaskInfo | null>(null);
    const [sortState, setSortState] = useState<SortState>(defaultSortState);
    const [filterPhone, setFilterPhone] = useState('');
    const [filterCustomer, setFilterCustomer] = useState('');
    const [filterCalled, setFilterCalled] = useState<string | undefined>();
    const [filterCallTime, setFilterCallTime] = useState<string[]>([]);
    const [filterStatus, setFilterStatus] = useState<CallRecordStatus[]>([]);
    const [visibleColumns, setVisibleColumns] = useState<string[]>(allColumnKeys);
    const [remarkVisible, setRemarkVisible] = useState(false);
    const [remarkRecordId, setRemarkRecordId] = useState('');

    const groupId = typeof window !== 'undefined' ? localStorage.getItem('group_id') || '' : '';
    const teamId = typeof window !== 'undefined' ? localStorage.getItem('team_id') || '' : '';

    const loadRecords = useCallback(
        (page: number) => {
            const sortParams = sortStateToParams(sortState);
            fetchRecordList({
                group_id: groupId,
                team_id: teamId,
                task_id: taskId,
                phone_number: filterPhone || undefined,
                customer_name: filterCustomer || undefined,
                human_intervention: filterCalled,
                start_time: filterCallTime[0] || undefined,
                end_time: filterCallTime[1] || undefined,
                status_list: filterStatus.length > 0 ? filterStatus : undefined,
                page,
                page_size: PAGE_SIZE,
                ...sortParams,
            });
        },
        [groupId, teamId, taskId, filterPhone, filterCustomer, filterCalled, filterCallTime, filterStatus, sortState, fetchRecordList],
    );

    useEffect(() => {
        if (taskId) {
            getCallTaskDetail({ id: taskId })
                .then(setTaskInfo)
                .catch(() => {});
        }
    }, [taskId]);

    useEffect(() => {
        loadRecords(recordPage);
    }, [recordPage, loadRecords]);

    const handleSort = (column: keyof SortState) => {
        const newState = updateSortState(sortState, column);
        setSortState(newState);
        setRecordPage(1);
    };

    const handleContinueTask = async () => {
        if (!taskInfo) return;
        try {
            if (taskInfo.status === 'paused') {
                await resumeCallTask({ id: taskId });
            } else {
                await startCallTask({ id: taskId });
            }
            Message.success(t('callCenter.common.success'));
            const detail = await getCallTaskDetail({ id: taskId });
            setTaskInfo(detail);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleBatchRecall = () => {
        Modal.confirm({
            title: t('callCenter.common.confirm'),
            content: t('callCenter.callRecord.batchRecallConfirm'),
            onOk: async () => {
                try {
                    const res = await batchRecall({ group_id: groupId, team_id: teamId, task_id: taskId });
                    Message.success(
                        t('callCenter.messages.batchRecallResult', {
                            total: res.total_records,
                            recallable: res.recallable_count,
                            success: res.success_count,
                            failed: res.failed_count,
                        }),
                    );
                    loadRecords(recordPage);
                } catch {
                    Message.error(t('callCenter.common.error'));
                }
            },
        });
    };

    const handleRecall = async (record: CallRecordItem) => {
        try {
            await recallRecord({ group_id: groupId, team_id: teamId, record_id: record.id });
            Message.success(t('callCenter.messages.recallSuccess'));
            loadRecords(recordPage);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleRemark = (record: CallRecordItem) => {
        setRemarkRecordId(record.id);
        setRemarkVisible(true);
    };

    const getSortDirection = (col: keyof SortState) => {
        const val = sortState[col];
        if (val === 1) return 'ascend' as const;
        if (val === -1) return 'descend' as const;
        return undefined;
    };

    const columnOptions = allColumnKeys.map((key) => ({
        key,
        label: t(`callCenter.callRecord.columns.${key === 'customer_phone' ? 'phone' : key === 'customer_name' ? 'name' : key === 'call_start_time' ? 'callTime' : key === 'call_duration' ? 'duration' : key === 'summary_content' ? 'summary' : key === 'fail_reason' ? 'failReason' : key}`),
    }));

    const allColumns: ColumnProps<CallRecordItem>[] = [
        {
            title: t('callCenter.callRecord.columns.phone'),
            dataIndex: 'customer_phone',
            sorter: true,
            sortOrder: getSortDirection('phone_number'),
            onSort: () => handleSort('phone_number'),
        },
        {
            title: t('callCenter.callRecord.columns.name'),
            dataIndex: 'customer_name',
        },
        {
            title: t('callCenter.callRecord.columns.status'),
            dataIndex: 'status',
            render: (_, record) => <CallStatusTag status={record.status} />,
        },
        {
            title: t('callCenter.callRecord.columns.failReason'),
            dataIndex: 'fail_reason',
        },
        {
            title: t('callCenter.callRecord.columns.duration'),
            dataIndex: 'call_duration',
            sorter: true,
            sortOrder: getSortDirection('call_duration'),
            onSort: () => handleSort('call_duration'),
        },
        {
            title: t('callCenter.callRecord.columns.callTime'),
            dataIndex: 'call_start_time',
            sorter: true,
            sortOrder: getSortDirection('call_start_time'),
            onSort: () => handleSort('call_start_time'),
        },
        {
            title: t('callCenter.callRecord.columns.summary'),
            dataIndex: 'summary_content',
            render: (_, record) => record.summary_content?.human_intervention || '-',
        },
        {
            title: t('callCenter.callRecord.columns.remark'),
            dataIndex: 'remarks',
            render: (_, record) => {
                const latest = record.remarks?.[record.remarks.length - 1];
                return latest ? latest.remark : '-';
            },
        },
        {
            title: t('callCenter.callRecord.columns.actions'),
            dataIndex: 'actions',
            width: 200,
            render: (_, record) => (
                <div className="flex items-center gap-1">
                    {record.conversation_id && (
                        <Button type="text" size="small" onClick={() => router.push(`/app/${record.conversation_id}`)}>
                            {t('callCenter.callRecord.conversation')}
                        </Button>
                    )}
                    <Button type="text" size="small" onClick={() => handleRecall(record)}>
                        {t('callCenter.callRecord.recall')}
                    </Button>
                    <Button type="text" size="small" onClick={() => handleRemark(record)}>
                        {t('callCenter.callRecord.remark')}
                    </Button>
                </div>
            ),
        },
    ];

    const filteredColumns = allColumns.filter((col) => {
        const key = col.dataIndex as string;
        return visibleColumns.includes(key);
    });

    const statusOptions: CallRecordStatus[] = ['pending', 'calling', 'answered', 'ended', 'unanswered', 'voicemail', 'failed'];

    const statItems = [
        { label: t('callCenter.callRecord.stats.answered'), value: recordStats.answered || 0, color: '#00B42A' },
        { label: t('callCenter.callRecord.stats.pending'), value: recordStats.pending || 0, color: '#FF7D00' },
        { label: t('callCenter.callRecord.stats.calling'), value: recordStats.calling || 0, color: '#165DFF' },
        { label: t('callCenter.callRecord.stats.dialing'), value: recordStats.dialing || 0, color: '#722ED1' },
        { label: t('callCenter.callRecord.stats.unanswered'), value: recordStats.unanswered || 0, color: '#F7BA1E' },
        { label: t('callCenter.callRecord.stats.failed'), value: recordStats.failed || 0, color: '#F53F3F' },
    ];

    return (
        <div className="p-4 h-full overflow-auto bg-gray-50 rounded-lg">
            {/* Breadcrumb header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <Button type="text" onClick={() => router.back()}>
                        &lt; {t('callCenter.callRecord.back')}
                    </Button>
                    {taskInfo && (
                        <>
                            <span className="font-semibold text-lg">{taskInfo.task_name}</span>
                            <TaskStatusTag status={taskInfo.status} />
                        </>
                    )}
                </div>
            </div>

            {taskInfo && (
                <div className="flex items-center gap-6 mb-4 text-sm text-gray-500">
                    <span>{t('callCenter.callRecord.totalCount')}: {taskInfo.total_count}</span>
                    <span>{t('callCenter.callRecord.agentLabel')}: {taskInfo.bot_name}</span>
                    <span>{t('callCenter.callRecord.creatorLabel')}: {taskInfo.created_by_name}</span>
                    <span>{t('callCenter.callRecord.strategyLabel')}: {taskInfo.call_task_type_label}</span>
                </div>
            )}

            <div className="flex items-center justify-between mb-4">
                <StatCards items={statItems} />
                <div className="flex items-center gap-2">
                    <Button type="primary" onClick={handleContinueTask}>
                        {t('callCenter.callRecord.continueTask')}
                    </Button>
                    <Button onClick={handleBatchRecall}>
                        {t('callCenter.callRecord.batchRecall')}
                    </Button>
                </div>
            </div>

            {/* Filter bar */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
                <Input
                    placeholder={t('callCenter.callRecord.filterPhone')}
                    style={{ width: 160 }}
                    value={filterPhone}
                    onChange={setFilterPhone}
                    allowClear
                />
                <Input
                    placeholder={t('callCenter.callRecord.filterCustomer')}
                    style={{ width: 160 }}
                    value={filterCustomer}
                    onChange={setFilterCustomer}
                    allowClear
                />
                <Select
                    placeholder={t('callCenter.callRecord.filterCalled')}
                    style={{ width: 140 }}
                    value={filterCalled}
                    onChange={setFilterCalled}
                    allowClear
                >
                    <Select.Option value="true">是</Select.Option>
                    <Select.Option value="false">否</Select.Option>
                </Select>
                <DatePicker.RangePicker
                    placeholder={[t('callCenter.callRecord.filterCallTime'), '']}
                    style={{ width: 260 }}
                    onChange={(dates) => {
                        if (dates && dates.length === 2) {
                            setFilterCallTime([
                                dates[0] ? (typeof dates[0] === 'string' ? dates[0] : (dates[0] as any).format('YYYY-MM-DD')) + ' 00:00:00' : '',
                                dates[1] ? (typeof dates[1] === 'string' ? dates[1] : (dates[1] as any).format('YYYY-MM-DD')) + ' 23:59:59' : '',
                            ]);
                        } else {
                            setFilterCallTime([]);
                        }
                    }}
                />
                <Select
                    placeholder={t('callCenter.callRecord.filterStatus')}
                    style={{ width: 200 }}
                    mode="multiple"
                    value={filterStatus}
                    onChange={setFilterStatus}
                    allowClear
                >
                    {statusOptions.map((s) => (
                        <Select.Option key={s} value={s}>
                            {t(`callCenter.callRecordStatus.${s}`)}
                        </Select.Option>
                    ))}
                </Select>
                <ColumnSettings
                    columns={columnOptions}
                    visibleKeys={visibleColumns}
                    onChange={setVisibleColumns}
                />
            </div>

            <Table
                columns={filteredColumns}
                data={recordList}
                rowKey="id"
                loading={recordLoading}
                pagination={{
                    total: recordTotal,
                    current: recordPage,
                    pageSize: PAGE_SIZE,
                    onChange: (page) => {
                        setRecordPage(page);
                    },
                    showTotal: true,
                }}
            />

            <RemarkModal
                visible={remarkVisible}
                recordId={remarkRecordId}
                groupId={groupId}
                teamId={teamId}
                onClose={() => setRemarkVisible(false)}
                onSuccess={() => loadRecords(recordPage)}
            />
        </div>
    );
};

export default CallRecordsPage;
