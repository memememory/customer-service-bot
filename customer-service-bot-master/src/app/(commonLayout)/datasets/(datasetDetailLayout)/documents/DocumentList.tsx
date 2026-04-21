'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMount, usePagination } from 'ahooks';
import { useTranslation } from 'react-i18next';
import { Tab, TabGroup, TabList, TabPanel, TabPanels, Transition } from '@headlessui/react';
import { Button, Badge, BadgeProps, Switch, Table, Dropdown, Input, Menu, Modal, Message, Popconfirm } from '@arco-design/web-react';
import { IconPlus, IconMore } from '@arco-design/web-react/icon';
import type { TableColumnProps } from '@arco-design/web-react';

import RenameModal from '@/app/components/Datasets/RenameModal';
import DeleteButton from '@/app/components/Widget/DeleteButton';
import ImageTextPage from '@/app/(commonLayout)/datasets/imageText/page';

import { useKnowledge } from '@/hooks/useKnowledge';
import { useFileRename } from '@/app/(commonLayout)/datasets/hooks/useDataset';
import { formatLocaleTime } from '@/utils/dayjs';
import useRequest from '@/hooks/useRequest';
import { fetchDocumentList, createDocImgQas } from '@/services/datasets';
import { updateFileStatus, deleteFile } from '@/services/file';
import { FileInfoResponse, ParseStatusEnum, FileStatusEnum } from '@/types/file';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';

const DocumentList = () => {
    const { t } = useTranslation();

    const router = useRouter();
    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const selectedTab = searchParams.get('tab') || '0';

    const [selectedIndex, setSelectedIndex] = useState<number>(Number(selectedTab));

    const { formatDocStatusMap } = useKnowledge();
    const { renameVisiable, setRenameVisiable, currentFile, onClickRename, submitRename } = useFileRename();

    const { indexingTechnique } = useDatasetDetailContext();

    const getDocumentList = async ({ current, pageSize }) => {
        return fetchDocumentList({
            kb_id: datasetId,
            page: current,
            page_size: pageSize,
        });
    };
    const {
        data,
        loading,
        pagination,
        refresh,
        runAsync: mutateDocuments,
        cancel: cancelQuery,
    } = usePagination(getDocumentList, {
        manual: true,
        defaultPageSize: 10,
        defaultCurrent: 1,
        pollingInterval: 10 * 1000,
        pollingWhenHidden: false,
        refreshOnWindowFocus: true,
    });

    const [isInitList, setIsInitList] = useState(false);
    const getList = async () => {
        await mutateDocuments({ current: pagination.current, pageSize: pagination.pageSize });
        setIsInitList(true);
    };

    const { loading: switchLoading, runAsync: mutateSwitch } = useRequest(updateFileStatus);
    const onClickSwitch = async (record: FileInfoResponse) => {
        await mutateSwitch(record.file_id, record.file_status === 0 ? 1 : 0);
        await mutateDocuments({ current: pagination.current, pageSize: pagination.pageSize });
    };

    const onSubmitDelete = (record: FileInfoResponse) => {
        deleteFile(record.file_id).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            mutateDocuments({ current: pagination.current, pageSize: pagination.pageSize });
        });
    };

    const onClickDetailSetting = (record: FileInfoResponse) => {
        router.push(`/datasets/documents/detail/settings?datasetId=${datasetId}&fileId=${record.file_id}`);
    };

    const checkListProcessing = (list: FileInfoResponse[] = []) => {
        // 定义完成状态的枚举值数组
        const completedStatuses = [
            ParseStatusEnum.Failed,
            ParseStatusEnum.Success,
            ParseStatusEnum.ForceNotProcess,
            ParseStatusEnum.UnknownError,
            FileStatusEnum.Enable,
            FileStatusEnum.Disabled,
        ];

        // 检查列表中是否有正在处理的文件
        return list.some((item) => {
            // 如果文件状态为准备中,说明正在处理
            if (item.parse_status === ParseStatusEnum.Prepare) {
                return true;
            }
            // 检查是否同时满足解析状态和文件状态都是完成状态
            const isCompleted = completedStatuses.includes(item.parse_status) && completedStatuses.includes(item.file_status);

            // 返回是否在处理中（非完成状态）
            return !isCompleted;
        });
    };

    useEffect(() => {
        const currentPageList = data?.list;
        // 如果列表为空，则停止轮询
        if (isInitList && !currentPageList?.length) {
            cancelQuery();
            return;
        }
        const isProcessing = checkListProcessing(currentPageList);
        if (!isProcessing) {
            cancelQuery();
        }
    }, [data, isInitList]);

    useEffect(() => {
        getList();
        return () => {
            cancelQuery();
        };
    }, []);

    const rowDropList = (record: FileInfoResponse) => {
        return (
            <Menu>
                <Menu.Item key="1" onClick={() => onClickRename(record)}>
                    {t('datasetDocuments.list.table.rename')}
                </Menu.Item>
                <Menu.Item key="2" onClick={() => onClickDetailSetting(record)}>
                    {t('datasetDocuments.list.action.settings')}
                </Menu.Item>
            </Menu>
        );
    };

    const columns: TableColumnProps[] = [
        {
            title: t('datasetDocuments.list.table.header.index'),
            dataIndex: 'key',
            width: 80,
            render: (text, record, index) => index + 1,
        },
        {
            title: t('datasetDocuments.list.table.header.fileName'),
            dataIndex: 'name',
            render: (text, record, index) => `${record.name}.${record.ext}`,
        },
        {
            title: t('datasetDocuments.list.table.header.words'),
            dataIndex: 'token_num',
            width: 150,
            align: 'center',
        },
        {
            title: t('datasetDocuments.list.table.header.hitCount'),
            dataIndex: 'recall_num',
            width: 200,
            align: 'center',
        },
        {
            title: t('datasetDocuments.list.table.header.uploadTime'),
            dataIndex: 'upload_time',
            width: 180,
            render: (text, record) => formatLocaleTime(text),
        },
        {
            title: t('datasetDocuments.list.table.header.status'),
            dataIndex: 'status',
            width: 100,
            render: (text, record) => {
                const statusMap = formatDocStatusMap(record);
                return (
                    <div className="flex items-center">
                        <Badge status={statusMap.status as BadgeProps['status']} />
                        <span className="pt-[1px] ml-1">{statusMap.stateDesc}</span>
                    </div>
                );
            },
        },
        {
            title: t('datasetDocuments.list.table.header.action'),
            dataIndex: 'operation',
            width: 120,
            render: (text, record) => (
                <div
                    className="group w-full flex items-center gap-x-1"
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                    }}
                >
                    <Switch className="mr-1" size="small" onChange={() => onClickSwitch(record)} checked={record.file_status === 0} />
                    <Dropdown droplist={rowDropList(record)} trigger="click" position="bottom">
                        <div className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-200 transition-colors ease-in-out duration-300 cursor-pointer">
                            <IconMore />
                        </div>
                    </Dropdown>
                    <Popconfirm
                        focusLock
                        position="left"
                        title={t('datasetDocuments.list.delete.title')}
                        content={t('datasetDocuments.list.delete.content')}
                        okButtonProps={{ status: 'danger' }}
                        okText={t('common.operation.sure')}
                        cancelText={t('common.operation.cancel')}
                        onOk={() => {
                            onSubmitDelete(record);
                        }}
                    >
                        <DeleteButton />
                    </Popconfirm>
                </div>
            ),
        },
    ];

    const onClickRow = (record) => {
        return {
            onClick: () => {
                router.push(`/datasets/documents/detail?datasetId=${datasetId}&fileId=${record.file_id}`);
            },
        };
    };

    const onClickAddFile = async () => {
        if (selectedIndex === 1) {
            const params = {
                datasetId: datasetId,
                question: '',
                answer: '',
            };
            const res = await createDocImgQas(params);
            Message.success(t('common.api.actionSuccess'));
            router.push(`/datasets/imageText/detail?datasetId=${datasetId}&elementId=${res.doc_img_qa.id}`);
        } else {
            router.push(`/datasets/documents/add?datasetId=${datasetId}`);
        }
    };

    const tabClassName = 'px-3 py-2 border-b-2 border-b-transparent data-[selected]:text-primary-600 data-[selected]:border-b-primary-600';

    const handleTabChange = (index: number) => {
        setSelectedIndex(index);
        router.push(`?datasetId=${datasetId}&tab=${index}`);
    };

    useEffect(() => {
        // 如果路由参数变化，更新选中 Tab
        setSelectedIndex(Number(selectedTab));
    }, [selectedTab]);

    return (
        <div className="mt-2 h-full overflow-hidden">
            <TabGroup className="flex flex-col h-full" defaultIndex={0} selectedIndex={selectedIndex} onChange={handleTabChange}>
                <TabList className="flex items-center gap-x-1 h-10 border-b border-b-gray-200">
                    <Tab className={tabClassName}>{t('common.datasetMenus.documents')}</Tab>
                    <Tab className={tabClassName}>{t('common.datasetMenus.imageText')}</Tab>
                    <div className="ml-auto">
                        <Button type="primary" size="small" onClick={onClickAddFile}>
                            <IconPlus />
                            {selectedIndex === 1 ? t('datasetDocuments.list.addImageText') : t('datasetDocuments.list.addFile')}
                        </Button>
                    </div>
                </TabList>
                <TabPanels className="flex-1 pt-4 overflow-hidden">
                    <TabPanel className="h-full overflow-auto">
                        <Table
                            rowKey="file_id"
                            rowClassName={() => 'cursor-pointer'}
                            border={false}
                            loading={loading || switchLoading}
                            columns={columns}
                            data={data?.list || []}
                            onRow={onClickRow}
                            pagination={pagination}
                        />
                    </TabPanel>
                    <TabPanel className="h-full">
                        <ImageTextPage></ImageTextPage>
                    </TabPanel>
                </TabPanels>
            </TabGroup>
            <RenameModal
                visible={renameVisiable}
                modalTitle={t('datasetDocuments.list.table.rename')}
                fieldLabel={t('datasetDocuments.list.table.name')}
                oldName={`${currentFile?.name}.${currentFile?.ext}`}
                onClose={() => setRenameVisiable(false)}
                onConfirm={(newName) => submitRename(newName, () => mutateDocuments({ current: pagination.current, pageSize: pagination.pageSize }))}
            />
        </div>
    );
};

export default DocumentList;
