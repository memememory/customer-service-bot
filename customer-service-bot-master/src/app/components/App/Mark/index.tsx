'use client';
import { useTranslation } from 'react-i18next';
import { memo, useEffect, useRef, useState, useContext } from 'react';
import { IconDelete, IconEdit, IconPlus, IconMore } from '@arco-design/web-react/icon';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, DatePicker, Dropdown, Menu, Modal, Switch } from '@arco-design/web-react';
const { RangePicker } = DatePicker;
const FormItem = Form.Item;
import ModalMark from '@/app/components/ModalMark';
import AddMark from './addMark';
import ImportMark from './importMark';
import { fetchMarkList, deleteMark, exportMark } from '@/services/app';
import { formatLocaleTime } from '@/utils/dayjs';
import { getFileType, fileToBase64, getFileSize, downloadBlob } from '@/utils';
import { useChatDataContext } from '@/app/(workSpaceLayout)/app/(appDetailLayout)/chatDataContext';

const Mark = () => {
    const { appName, botId } = useChatDataContext();
    const { t } = useTranslation();
    const [data, setData] = useState([]);
    const [visible, setVisible] = useState(false);
    const [editShow, setEditShow] = useState(false);
    const [importShow, setImportShow] = useState(false);
    const [editData, setEditData] = useState({});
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
        fetchMarkList({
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
            title: t('appAnnotation.table.header.question'),
            dataIndex: 'question',
            width: 200,
        },
        {
            title: t('appAnnotation.table.header.answer'),
            dataIndex: 'answer',
        },
        {
            title: t('appAnnotation.table.header.match'),
            dataIndex: 'match',
            width: 200,
            render: (col, record, index) => {
                const parts = record.similar_questions ? record.similar_questions.split('#') : [];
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
            title: t('appAnnotation.table.header.hits'),
            dataIndex: 'recall_num',
            width: 100,
        },
        {
            title: t('appAnnotation.table.header.createdAt'),
            dataIndex: 'created_time',
            width: 180,
            render: (text) => formatLocaleTime(text),
        },

        {
            title: t('appAnnotation.table.header.user'),
            dataIndex: 'updated_by',
            width: 100,
        },
        {
            title: t('appAnnotation.table.header.actions'),
            dataIndex: 'actions',
            width: 180,
            render: (col, record, index) => (
                <>
                    <div className="flex">
                        <span className="text-[#2563EB] text-sm cursor-pointer " onClick={() => handleEdit(record)}>
                            {t('appAnnotation.editModal.edit')}
                        </span>
                        <span className="text-[#2563EB] text-sm ml-4 cursor-pointer" onClick={() => delMember(record)}>
                            {t('appAnnotation.editModal.del')}
                        </span>
                    </div>
                </>
            ),
        },
    ];
    const handleEdit = (record) => {
        setEditData(record);
        setEditShow(true);
    };

    const delMember = (record) => {
        Modal.confirm({
            title: t('appAnnotation.editModal.removeThisCache'),
            okButtonProps: { status: 'danger' },
            onOk: async () => {
                try {
                    let data = {
                        group_id: localStorage.getItem('group_id'),
                        team_id: localStorage.getItem('team_id'),
                        id: record.id,
                    };
                    const res = await deleteMark(data);
                    if (res) {
                        getList();
                    }
                } catch (error) {
                    console.error('删除失败:', error);
                }
            },
        });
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
        exportMark(data).then((blob) => {
            downloadBlob(blob, '标注.xlsx');
        });
    };
    function onSuccess() {
        getList();
        setVisible(false);
    }
    function onClose() {
        setVisible(false);
        setEditShow(false);
        setImportShow(false);
    }
    function onAnswerChange() {
        getList();
        setEditShow(false);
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
            <div className="flex justify-end items-center mb-4">
                {/* <h1 className="text-base font-bold text-slate-850 m-0">{appName}</h1> */}
                <div className="flex items-center">
                    <Input
                        placeholder={t('appAnnotation.editModal.placeholder')}
                        className="bg-white border border-gray-300 w-[150px]  rounded-md "
                        value={keyword}
                        onChange={(value) => setKeyword(value)}
                        onKeyDown={handleKeyDown}
                    />
                    <Button type="primary" onClick={() => setVisible(true)} icon={<IconPlus />} className=" ml-3  rounded-md ">
                        {t('appAnnotation.table.header.addAnnotation')}
                    </Button>
                    <Dropdown
                        position="br"
                        trigger="click"
                        droplist={
                            <Menu>
                                <Menu.Item key="1" onClick={() => setImportShow(true)}>
                                    {t('appAnnotation.table.header.bulkImport')}
                                </Menu.Item>
                                <Menu.Item key="2" onClick={onDownload}>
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
            {visible && <AddMark botId={botId} visible={visible} onClose={onClose} onSuccess={onSuccess} />}
            {editShow && <ModalMark botId={botId} visible={editShow} onClose={onClose} item={editData} onAnswerChange={onAnswerChange} />}
            {importShow && <ImportMark botId={botId} visible={importShow} onClose={onClose} onSuccess={onSuccess} />}
        </div>
    );
};

export default Mark;
