'use client';
import { useTranslation } from 'react-i18next';
import { memo, useEffect, useRef, useState, useContext } from 'react';
import { ChatDataContext } from '../chatDataContext';
import { IconDelete, IconEdit, IconPlus, IconMore } from '@arco-design/web-react/icon';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, DatePicker, Dropdown, Menu, Modal, Switch } from '@arco-design/web-react';
import Add from './add';
import { fetchSynonymsList, deleteSynonyms, updateSynonyms, exportSynonyms } from '@/services/app';
import { formatLocaleTime } from '@/utils/dayjs';
import { getFileType, fileToBase64, getFileSize, downloadBlob } from '@/utils';
const Synonym = () => {
    const { t } = useTranslation();
    const { appName, botId } = useContext(ChatDataContext);
    const [data, setData] = useState([]);
    const [visible, setVisible] = useState(false);
    const [editData, setEditData] = useState(null);
    const [keyword, setKeyword] = useState('');
    const [pagination, setPagination] = useState({
        sizeCanChange: true,
        showTotal: true,
        total: 0,
        pageSize: 10,
        current: 1,
        pageSizeChangeResetCurrent: true,
    });
    const getList = (currentPagination = pagination) => {
        if (!botId) {
            return;
        }
        const { current, pageSize } = currentPagination;
        const offset = (current - 1) * pageSize;
        fetchSynonymsList({
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            bot_id: botId,
            start_time: '',
            end_time: '',
            keyword: keyword,
            offset,
            limit: pageSize,
        }).then((res) => {
            setData(res.list);
            setPagination((prevPagination) => ({
                ...prevPagination,
                total: res.total,
            }));
        });
    };

    const columns: TableColumnProps[] = [
        {
            title: t('appLog.synonym.word'),
            dataIndex: 'word',
        },
        {
            title: t('appLog.synonym.title'),
            dataIndex: 'synonym',
            render: (col, record, index) => {
                const parts = record.synonym ? record.synonym.split('#') : [];
                if (parts.length > 0) {
                    return (
                        <div>
                            {parts.map((part, index) => (
                                <div key={index}>{part}</div>
                            ))}
                        </div>
                    );
                }
                return null;
            },
        },
        {
            title: t('appLog.table.header.time'),
            dataIndex: 'created_time',
            render: (text) => formatLocaleTime(text),
        },
        {
            title: t('appLog.table.header.status'),
            dataIndex: 'enabled',
            render: (col, record, index) => (
                <>
                    <Switch checked={record.enabled} onChange={(checked) => changeAble({ ...record, enabled: checked })} />
                </>
            ),
        },
        {
            title: t('appLog.synonym.upUser'),
            dataIndex: 'updated_by',
        },
        {
            title: t('appAnnotation.table.header.actions'),
            dataIndex: 'actions',
            render: (col, record, index) => (
                <div className="flex">
                    <span className="text-[#2563EB] text-sm cursor-pointer " onClick={() => handleEdit(record)}>
                        {t('appAnnotation.editModal.edit')}
                    </span>
                    <span className="text-[#2563EB] text-sm ml-4 cursor-pointer" onClick={() => delMember(record)}>
                        {t('appAnnotation.editModal.del')}
                    </span>
                </div>
            ),
        },
    ];
    const changeAble = async (record) => {
        console.log(record);
        const data = {
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            id: record.id,
            enabled: record.enabled,
        };
        const response = await updateSynonyms(data);
        if (response) {
            setData((prevData) => prevData.map((item) => (item.id === record.id ? { ...item, enabled: !item.enabled } : item)));
        } else {
            // 处理更新失败的情况
            console.error('更新失败');
        }
    };
    const delMember = (record) => {
        Modal.confirm({
            title: t('accountSettings.content.deleteAccountConfirmContent'),
            okButtonProps: { status: 'danger' },
            onOk: async () => {
                try {
                    let data = {
                        group_id: localStorage.getItem('group_id'),
                        team_id: localStorage.getItem('team_id'),
                        id: record.id,
                    };
                    const res = await deleteSynonyms(data);
                    if (res) {
                        getList();
                    }
                } catch (error) {
                    console.error('删除失败:', error);
                }
            },
        });
    };
    const handleEdit = (record) => {
        setEditData(record);
        modalShow(true);
    };
    const modalShow = (flag) => {
        setVisible(flag);
    };
    const onChangeTable = (newPagination) => {
        setPagination(newPagination);
        getList(newPagination);
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            const newPagination = {
                ...pagination,
                current: 1,
            };
            setPagination(newPagination);
            getList(newPagination);
        }
    };
    const onDownload = () => {
        let data = {
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            bot_id: botId,
        };
        exportSynonyms(data).then((blob) => {
            downloadBlob(blob, '同义词.xlsx');
        });
    };
    function onSuccess() {
        getList();
        onClose();
    }
    function onClose() {
        setVisible(false);
        setEditData(null);
    }
    const outerDivRef = useRef(null);
    const [tableHeight, setTableHeight] = useState(0);
    useEffect(() => {
        getList();
        if (outerDivRef.current) {
            const height = outerDivRef.current.offsetHeight - 100;
            setTableHeight(height);
        }
    }, [botId]);
    return (
        <div className="h-full flex flex-col ">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-base font-bold text-slate-850 m-0">{appName}</h1>
                <div className="flex items-center">
                    <Input
                        placeholder={t('appAnnotation.editModal.placeholder')}
                        className="bg-white border border-gray-300 w-[150px]  rounded-md "
                        value={keyword}
                        onChange={(value) => setKeyword(value)}
                        onKeyDown={handleKeyDown}
                    />
                    <Button type="primary" onClick={() => modalShow('add')} icon={<IconPlus />} className=" ml-3  rounded-md ">
                        {t('appLog.synonym.title')}
                    </Button>
                    <Dropdown
                        position="br"
                        trigger="click"
                        droplist={
                            <Menu>
                                <Menu.Item key="1" onClick={onDownload}>
                                    {t('appAnnotation.table.header.bulkExport')}
                                </Menu.Item>
                            </Menu>
                        }
                    >
                        <div className="flex w-8 h-8 py-1.25 justify-center items-center gap-2.5 rounded-md border border-[#E5E6EB] bg-white cursor-pointer ml-3">
                            <IconMore />
                        </div>
                    </Dropdown>
                </div>
            </div>
            <div ref={outerDivRef} className="flex-1 h-full">
                <Table
                    rowKey={(record) => record.id}
                    scroll={{ y: tableHeight }}
                    columns={columns}
                    data={data}
                    pagination={pagination}
                    onChange={onChangeTable}
                />
            </div>
            {visible && <Add botId={botId} visible={visible} item={editData} onClose={onClose} onSuccess={onSuccess} />}
        </div>
    );
};

export default Synonym;
