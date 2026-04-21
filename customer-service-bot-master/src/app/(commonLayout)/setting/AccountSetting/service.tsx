'use client';

import { useTranslation } from 'react-i18next';
import { IconMore, IconPlus } from '@arco-design/web-react/icon';
import { Form, Input, Select, Message, Button, Table, Radio, Menu, Modal } from '@arco-design/web-react';
const FormItem = Form.Item;
const RadioGroup = Radio.Group;
import { useAppContext } from '@/context/AppContext';
import { useState, useEffect } from 'react';
const Option = Select.Option;
const rerankModeOptions = [{ provider: 'bge-reranker-large', model: 'bge-reranker-model' }];
import { agentList, agentAdd, agentDel, agentChangestatus } from '@/services/user';
import { fetchAppList } from '@/services/app';
import ModalBox from '@/app/components/Widget/Modal';

type AppEditModalProps = {};
export default function UserDeatil({}: AppEditModalProps) {
    const { t } = useTranslation();
    const { userInfo, selectGoupId } = useAppContext();
    const [pageNo, setPageNo] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [visible, setVisible] = useState(false);
    const [tableData, setTableData] = useState([]);
    const [total, setTotal] = useState(0);
    const [form] = Form.useForm();
    const [formState, setFormState] = useState({
        name: '',
        email: '',
        role: '',
        bot_id: '',
    });
    const [options, setOptions] = useState([]);
    const groupId = localStorage.getItem('group_id');
    const teamId = localStorage.getItem('team_id');
    function getAgentList() {
        setTableData([]);
        let data = {
            team_id: teamId,
            bot_id: '',
            group_id: groupId,
        };
        agentList(data).then((res) => {
            setTableData(res.list);
            setTotal(res.list.length);
        });
    }
    function getAppList() {
        let data = {
            group_id: groupId,
            team_id: teamId,
            offset: 0,
            limit: 100,
        };
        fetchAppList(data).then((res) => {
            setOptions(res.list);
        });
    }
    const saveMember = (changeValue) => {
        console.log(changeValue);
        agentAdd({
            group_id: groupId,
            team_id: teamId,
            name: changeValue.name,
            user_email: changeValue.email,
            role: changeValue.role,
            bot_ids: changeValue.bot_ids,
        }).then((res) => {
            getAgentList();
            onClose();
            form.resetFields();
        });
    };
    const changeStatus = (record) => {
        agentChangestatus({
            team_id: teamId,
            bot_id: record.bot_id,
            user_email: record.user_email,
            status: record.permission === 'enable' ? 'able' : 'enable',
        }).then((res) => {});
    };
    const delMember = (record) => {
        Modal.confirm({
            title: t('accountSettings.content.deleteAccountConfirmContent'),
            okButtonProps: { status: 'danger' },
            onOk: () => {
                agentDel({
                    team_id: teamId,
                    bot_id: record.bot_id,
                    user_emails: [record.user_email],
                    roles: [record.role],
                }).then((res) => {
                    getAgentList();
                });
            },
        });
    };

    const columns = [
        {
            title: t('accountSettings.content.name'),
            dataIndex: 'user_name',
        },
        {
            title: t('accountSettings.content.status'),
            dataIndex: 'permission',
            render: (col, record, index) => (
                <>
                    <div>{record.permission === 'able' ? <span>启用</span> : <span>禁用</span>}</div>
                </>
            ),
        },
        {
            title: t('accountSettings.content.role'),
            dataIndex: 'role',
            render: (col, record, index) => <>{record.role === 'admin' ? <div>坐席管理员</div> : <div>坐席</div>}</>,
        },
        {
            title: 'bot',
            dataIndex: 'bot_name',
        },
        {
            title: t('accountSettings.content.opreation'),
            dataIndex: 'opreation',
            render: (_, record) => (
                <>
                    {record.user_id !== userInfo.id ? (
                        <div>
                            <span className="text-primary-500 cursor-pointer mr-2" onClick={() => changeStatus(record)}>
                                {record.permission === 'able' ? t('accountSettings.content.suspend') : t('accountSettings.content.open')}
                            </span>
                            <span className="text-primary-500 cursor-pointer" onClick={() => delMember(record)}>
                                {t('accountSettings.content.delete')}
                            </span>
                        </div>
                    ) : null}
                </>
            ),
        },
    ];
    const onClose = () => {
        setVisible(false);
    };
    useEffect(() => {
        getAgentList();
        getAppList();
    }, []);

    return (
        <>
            <div className="flex-1 p-6">
                <div className="flex  items-center mb-3">
                    <div className="font-bold text-lg mr-4 overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px]">
                        {t('accountSettings.seats.manage')}
                    </div>
                    <span className="text-gray-400">
                        {t('accountSettings.content.totalNum')} <span className="text-black">{total}</span>
                    </span>
                </div>
                <div className="flex justify-end items-center mb-4">
                    <Button type="primary" icon={<IconPlus />} onClick={() => setVisible(true)}>
                        {t('accountSettings.seats.add')}
                    </Button>
                </div>
                <Table rowKey={(record) => record.user_id} columns={columns} data={tableData} />
            </div>
            <ModalBox visible={visible} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
                <div className="mb-4 text-base font-bold">{t('accountSettings.seats.add')}</div>
                <Form style={{ width: '100%' }} autoComplete="off" layout="vertical" form={form} onSubmit={saveMember}>
                    <FormItem
                        label={t('accountSettings.content.name')}
                        field="name"
                        rules={[{ required: true, message: t('accountSettings.add.namePlaceholder') }]}
                    >
                        <Input placeholder={t('accountSettings.add.namePlaceholder')} className="rounded-md" />
                    </FormItem>
                    <FormItem
                        label={t('accountSettings.content.email')}
                        field="email"
                        rules={[{ required: true, message: t('accountSettings.add.emailPlaceholder') }]}
                    >
                        <Input placeholder={t('accountSettings.add.emailPlaceholder')} className="rounded-md" />
                    </FormItem>
                    <FormItem
                        label={t('accountSettings.content.role')}
                        field="role"
                        rules={[{ required: true, message: t('accountSettings.add.rolePlaceholder') }]}
                    >
                        <RadioGroup>
                            <Radio value="admin"> {t('accountSettings.seats.admin')}</Radio>
                            <Radio value="agent"> {t('accountSettings.seats.title')}</Radio>
                        </RadioGroup>
                    </FormItem>
                    <FormItem label="bot" field="bot_ids" rules={[{ required: true, message: t('accountSettings.add.botPlaceholder') }]}>
                        <Select mode="multiple" maxTagCount={2} placeholder={t('accountSettings.add.selectPlaceholder')}>
                            {options.map((option, index) => (
                                <Option key={option.id} value={option.id}>
                                    {option.name}
                                </Option>
                            ))}
                        </Select>
                    </FormItem>
                    <FormItem className="flex justify-end items-center mb-0">
                        <Button className="h-7 " onClick={onClose}>
                            {t('accountSettings.content.cancle')}
                        </Button>
                        <Button className="h-7  ml-3" type="primary" htmlType="submit">
                            {t('accountSettings.content.confirm')}
                        </Button>
                    </FormItem>
                </Form>
            </ModalBox>
        </>
    );
}
