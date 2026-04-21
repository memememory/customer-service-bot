'use client';
import { useTranslation } from 'react-i18next';
import { memo, useRef, useState, useContext, useEffect } from 'react';
import { ChatDataContext } from '../chatDataContext';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, DatePicker } from '@arco-design/web-react';
const { RangePicker } = DatePicker;
import ModalLogs from '@/app/components/ModalLogs';
import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';
import { logsList, logsExport } from '@/services/app';
import { formatLocaleTime } from '@/utils/dayjs';
import { getFileType, fileToBase64, getFileSize, downloadBlob, isNullOrUndefined } from '@/utils';

const LogsList = () => {
    const { appName, botId } = useContext(ChatDataContext);
    const { t } = useTranslation();
    const [data, setData] = useState([]);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [keyword, setKeyword] = useState('');
    const [dateString, setDateString] = useState([]);
    const [editData, setEditData] = useState(null);
    const [pagination, setPagination] = useState({
        sizeCanChange: true,
        showTotal: true,
        total: 0,
        pageSize: 10,
        current: 1,
        pageSizeChangeResetCurrent: true,
    });
    const isLoadingRef = useRef(false);

    const getList = (date = dateString, currentPagination = pagination, source = '', is_tagged = '') => {
        if (!botId || isLoadingRef.current) return;
        isLoadingRef.current = true; //加载中

        const { current, pageSize } = currentPagination;
        const offset = (current - 1) * pageSize;
        logsList({
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            bot_id: botId,
            start_time: date[0] ? date[0] + ' 00:00:00' : '',
            end_time: date[1] ? date[1] + ' 23:59:59' : '',
            keyword: keyword,
            offset,
            limit: pageSize,
            source,
            is_tagged,
        })
            .then((res) => {
                setData(res.list);
                setPagination((prev) => ({
                    ...prev,
                    total: res.total,
                }));
                isLoadingRef.current = false;
            })
            .catch(() => {
                isLoadingRef.current = false;
            });
    };

    const onChangeTable = (newPagination, sort, filters) => {
        let updatedPagination = newPagination;
        // 检查 filters 是否改变，如果改变则将当前页码设置为 1
        if ((filters.source && filters.source.length > 0) || (filters.is_tagged && filters.is_tagged.length > 0)) {
            updatedPagination = {
                ...newPagination,
                current: 1,
            };
        }
        let source = filters.source ? filters.source[0] : '';
        let is_tagged = filters.is_tagged ? filters.is_tagged[0] : '';
        if (!isLoadingRef.current) {
            setPagination(updatedPagination);
            getList(dateString, updatedPagination, source, is_tagged);
        }
    };

    const handleDate = (dateString) => {
        let date = dateString != undefined ? dateString : [];
        setDateString(date);
        const newPagination = {
            ...pagination,
            current: 1,
        };
        setPagination(newPagination);
        getList(date, newPagination);
    };

    const columns: TableColumnProps[] = [
        {
            title: t('appLog.table.header.summary'),
            dataIndex: 'name',
            render: (_, record) => (
                <div>
                    <span className="text-primary-500 cursor-pointer" onClick={() => openDrawer(record)}>
                        {record.name}
                    </span>
                </div>
            ),
        },
        {
            title: t('appLog.table.header.user'),
            dataIndex: 'user_name',
        },
        {
            title: t('appLog.table.header.messageCount'),
            dataIndex: 'count',
        },
        {
            title: t('appLog.table.header.source'),
            dataIndex: 'source',
            filters: [
                {
                    text: 'web',
                    value: 'web',
                },
                {
                    text: '调试',
                    value: 'console',
                },
                {
                    text: 'api',
                    value: 'api',
                },
            ],
            filterMultiple: false,
        },
        {
            title: t('appLog.table.header.is_tagged'),
            dataIndex: 'is_tagged',
            // filters: [
            //     {
            //         text: '是',
            //         value: true,
            //     },
            //     {
            //         text: '否',
            //         value: false,
            //     },
            // ],
            // onFilter: (value, row) => row.pinned == value,
            filterMultiple: false,
            render: (_, record) => <div className="flex">{record.is_tagged ? '是' : '否'}</div>,
        },
        {
            title: t('appLog.table.header.userRate'),
            dataIndex: 'userRate',
            render: (_, record) => (
                <div className="flex items-center">
                    <IconLike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                    <span>{record.user_like_count}</span>
                    <IconDislike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3" />
                    <span>{record.user_dislike_count}</span>
                </div>
            ),
        },
        {
            title: t('appLog.table.header.adminRate'),
            dataIndex: 'adminRate',
            render: (_, record) => (
                <div className="flex items-center">
                    <IconLike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                    <span>{record.operator_like_count}</span>
                    <IconDislike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3" />
                    <span>{record.operator_dislike_count}</span>
                </div>
            ),
        },
        {
            title: t('appLog.table.header.updatedTime'),
            dataIndex: 'updated_time',
            width: 180,
            render: (text) => formatLocaleTime(text),
        },
        {
            title: t('appLog.table.header.time'),
            dataIndex: 'created_time',
            width: 180,
            render: (text) => formatLocaleTime(text),
        },
    ];

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            const newPagination = {
                ...pagination,
                current: 1,
            };
            setPagination(newPagination);
            getList(dateString, newPagination);
        }
    };

    const openDrawer = (record) => {
        setEditData(record);
        setDrawerVisible(true);
    };

    const closeDrawer = () => {
        setDrawerVisible(false);
        getList();
    };
    // 添加标注成功，改变状态
    const addMark = () => {
        const index = data.findIndex((item) => item.conversation_id === editData?.conversation_id);
        if (index !== -1) {
            const newData = [...data];
            newData[index].is_tagged = true;
            setData(newData);
        }
    };

    const onDownload = () => {
        let data = {
            bot_id: botId,
        };
        logsExport(data).then((blob) => {
            downloadBlob(blob, '日志.xlsx');
        });
    };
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
                    <RangePicker className="bg-white border border-gray-300 w-[216px]  rounded-md " onChange={handleDate} />
                    <Input
                        placeholder={t('appAnnotation.editModal.placeholder')}
                        className="bg-white border border-gray-300 w-[150px] ml-3 rounded-md "
                        value={keyword}
                        onChange={(value) => setKeyword(value)}
                        onKeyDown={handleKeyDown}
                    />
                    <Button type="primary" htmlType="submit" className="ml-3  rounded-md " onClick={onDownload}>
                        {t('appLog.table.pagination.export')}
                    </Button>
                </div>
            </div>
            <div ref={outerDivRef} className="flex-1 h-full">
                <Table
                    loading={isLoadingRef.current}
                    rowKey={(record) => record.conversation_id}
                    scroll={{ y: tableHeight }}
                    columns={columns}
                    data={data}
                    pagination={pagination}
                    onChange={onChangeTable}
                />
            </div>

            {drawerVisible && (
                <ModalLogs botId={botId} isEdit={false} visible={drawerVisible} item={editData} onClose={closeDrawer} onAddMark={addMark} />
            )}
        </div>
    );
};

export default LogsList;
