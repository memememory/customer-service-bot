import { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { Table } from '@arco-design/web-react';
import useRequest from '@/hooks/useRequest';
import { previewTable } from '@/services/file';

import type { TableColumnProps } from '@arco-design/web-react';
import type { FileInfo } from '@/types/file';

type PreviewTableProps = {
    file: FileInfo;
}


const PreviewTable: FC<PreviewTableProps> = ({ file }) => {
    const { t } = useTranslation();
    const { data: previewData, runAsync: getPreviewData } = useRequest(previewTable);
    const { list = [] } = previewData || {};


    const columns: TableColumnProps[] = [
        {
            title: t('datasetCreation.stepOne.previewTable.header.index'),
            dataIndex: 'key',
        },
        {
            title: t('datasetCreation.stepOne.previewTable.header.question'),
            dataIndex: 'question',
        },
        {
            title: t('datasetCreation.stepOne.previewTable.header.answer'),
            dataIndex: 'answer',
        },
    ];

    useEffect(() => {
        if (file) {
            getPreviewData(file.file_id);
        }
    }, [file]);

    return (
        <div className="preview-table">
            <div className="py-6 text-base font-medium leading-6 text-gray-850">{t('datasetCreation.stepOne.previewTable.title')}</div>
            <Table rowKey="key" border={false} columns={columns} data={list} pagination={false} />
        </div>
    )
};

export default PreviewTable;