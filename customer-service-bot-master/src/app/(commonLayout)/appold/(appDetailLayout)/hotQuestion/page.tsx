'use client';
import { useTranslation } from 'react-i18next';
import { memo, useEffect, useRef, useState, useContext } from 'react';
import { ChatDataContext } from '../chatDataContext';
import { IconDelete, IconPlusCircle, IconSettings } from '@arco-design/web-react/icon';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, DatePicker } from '@arco-design/web-react';
const { RangePicker } = DatePicker;
const FormItem = Form.Item;
import ModalHot from './modalHot';
import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';

const Synonym = () => {
    const { t } = useTranslation();
    const { appName } = useContext(ChatDataContext);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const deleteAdmin = (record) => {
        setDrawerVisible(true);
    };
    const columns: TableColumnProps[] = [
        {
            title: '提问',
            dataIndex: 'name',
            render: (_, record) => (
                <div>
                    <span className="text-primary-500 cursor-pointer" onClick={() => deleteAdmin(record)}>
                        {record.name}
                    </span>
                </div>
            ),
        },
        {
            title: '答案',
            dataIndex: 'salary',
        },
        {
            title: '创建时间',
            dataIndex: 'address',
        },
        {
            title: '热度值',
            dataIndex: 'email',
        },
        {
            title: t('appAnnotation.table.header.actions'),
            dataIndex: 'actions',
            render: (col, record, index) => (
                <>
                    <div className="flex">
                        <IconLike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                        <IconDislike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3" />
                        <IconPlusCircle className="cursor-pointer ml-3 text-[#00000040]" />
                        <IconDelete className="cursor-pointer ml-3 text-[#00000040]" />
                    </div>
                </>
            ),
        },
    ];
    const data = [
        {
            key: '1',
            name: 'Jane Doe',
            salary: 23000,
            address: '32 Park Road, London',
            email: 'jane.doe@example.com',
        },
        {
            key: '2',
            name: 'Alisa Ross',
            salary: 25000,
            address: '35 Park Road, London',
            email: 'alisa.ross@example.com',
        },
        {
            key: '3',
            name: 'Kevin Sandra',
            salary: 22000,
            address: '31 Park Road, London',
            email: 'kevin.sandra@example.com',
        },
        {
            key: '4',
            name: 'Ed Hellen',
            salary: 17000,
            address: '42 Park Road, London',
            email: 'ed.hellen@example.com',
        },
        {
            key: '5',
            name: 'William Smith',
            salary: 27000,
            address: '62 Park Road, London',
            email: 'william.smith@example.com',
        },
    ];
    const closeDrawer = () => {
        setDrawerVisible(false);
    };
    const initialItem = {
        content: '33333',
    };
    const question = '111111';
    const [item, setItem] = useState(initialItem); // 使用 useState 管理 item 状态
    return (
        <div>
            <Table columns={columns} data={data} />
            {drawerVisible && <ModalHot visible={drawerVisible} onClose={closeDrawer} item={item} question={question} />}
        </div>
    );
};

export default Synonym;
