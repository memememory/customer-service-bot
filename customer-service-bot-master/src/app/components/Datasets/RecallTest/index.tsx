'use client';

import { useState } from 'react';
import { Table, TableColumnProps } from '@arco-design/web-react';
import { usePagination } from 'ahooks';
import { useTranslation } from 'react-i18next';
import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import { useRecallTestContext } from '@/context/RecallTestContext';
import { formatLocaleTime } from '@/utils/dayjs';
import { RetrievalConfig } from '@/types/app';

import { fetchRecallRecords } from '@/services/datasets';

import TextAreaWithButton from './TextAreaWithButton';

const RecallTest = () => {
    const { t } = useTranslation();
    const [submitLoading, setSubmitLoading] = useState(false);
    const [text, setText] = useState('');

    const { dataset: currentDataset } = useDatasetDetailContext();
    const retrievalConfig = currentDataset?.retrieval_model as RetrievalConfig;
    const datasetId = currentDataset?.id;

    const { setRecallResultList } = useRecallTestContext();

    const getRecallRecordList = async ({ current, pageSize }) => {
        return fetchRecallRecords({ datasetId, current, pageSize });
    };
    const { data, loading, pagination, runAsync: mutateRecords } = usePagination(getRecallRecordList);
    const queryRecallRecords = async () => {
        try {
            await mutateRecords({ current: pagination.current, pageSize: pagination.pageSize });
        } catch (err) {
            console.error('[RecallTest - queryRecallRecords] err:', err);
        }
    };

    const formatRecallSource = (source: string) => {
        const sourceMap = {
            0: t('datasetRecallTest.source.recallTest'),
        };
        return sourceMap[source] || source;
    };

    const columns: TableColumnProps[] = [
        {
            title: t('datasetRecallTest.table.header.source'),
            dataIndex: 'key',
            width: 130,
            render: (text, record, index) => formatRecallSource(record.source),
        },
        {
            title: t('datasetRecallTest.table.header.text'),
            dataIndex: 'query',
        },
        {
            title: t('datasetRecallTest.table.header.time'),
            dataIndex: 'created_time',
            width: 180,
            render: (text) => formatLocaleTime(text),
        },
    ];

    const onClickRow = (record) => {
        return {
            onClick: () => {
                setText(record.query);
            },
        };
    };

    return (
        <>
            <TextAreaWithButton
                datasetId={datasetId}
                setRecallResult={setRecallResultList}
                // onSubmit={showRightPanel}
                onUpdateList={queryRecallRecords}
                loading={submitLoading}
                setLoading={setSubmitLoading}
                value={text}
                retrievalConfig={retrievalConfig}
            />
            <div className="mt-6 flex-1 overflow-y-auto">
                <div className="pb-4 text-base font-medium leading-6">{t('datasetRecallTest.recents')}</div>
                <Table
                    rowKey="id"
                    rowClassName={() => 'cursor-pointer'}
                    size="small"
                    border={false}
                    loading={loading}
                    columns={columns}
                    data={data?.list}
                    onRow={onClickRow}
                    pagination={false}
                />
            </div>
        </>
    );
};

export default RecallTest;
