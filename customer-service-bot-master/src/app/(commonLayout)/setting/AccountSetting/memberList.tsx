'use client';

import { useTranslation } from 'react-i18next';
import { IconMore, IconPlus } from '@arco-design/web-react/icon';
import { Button, Table, Modal, Menu, Dropdown, Message, TableColumnProps } from '@arco-design/web-react';
import { useAppContext } from '@/context/AppContext';
import { useState, useEffect, useCallback, useRef } from 'react';
import { teamMemberList, teamDelMember, teamMemberStatus, groupAdminsList, groupDelAdmin } from '@/services/user';
import { CoinsStacked01 } from '@/app/components/base/icons/src/vender/line/financeAndECommerce';

// 组件属性类型
interface AppEditModalProps {
    group_id?: string;
    parentGroup_id?: string;
    team_id?: string;
    title?: string;
    visible: boolean;
    addFlag: boolean;
    onClose: () => void;
    addTeam?: () => void;
    getAdmin?: (foundUser) => void;
}

// 初始分页配置
const initialPagination = {
    showTotal: true,
    total: 0,
    pageSize: 10,
    current: 1,
    pageSizeChangeResetCurrent: true,
};

export default function UserDetail({ group_id, parentGroup_id, team_id, title, visible, addFlag, onClose, getAdmin }: AppEditModalProps) {
    const { t } = useTranslation();
    const { userInfo } = useAppContext();
    // 状态管理
    const [tableData, setTableData] = useState([]);
    const [memberNum, setMemberNum] = useState(0);
    const [pagination, setPagination] = useState(initialPagination);
    const [userRole, setUserRole] = useState('');
    const isLoadingRef = useRef(false);
    // 获取团队成员列表
    const getTeamMemberList = useCallback(
        async (currentPagination = pagination) => {
            if (isLoadingRef.current) return;
            isLoadingRef.current = true; //加载中
            try {
                const { current, pageSize } = currentPagination;
                const offset = (current - 1) * pageSize;
                const groupId = userInfo.is_super_admin ? parentGroup_id : localStorage.getItem('group_id') || '';

                const res: any = await teamMemberList({
                    group_id: groupId,
                    team_id: team_id || '',
                    offset,
                    limit: pageSize,
                });

                setTableData(res.list || []);
                setPagination((prev) => ({ ...prev, total: res.total || 0 }));
                setMemberNum(res.member_num);
                isLoadingRef.current = false;
            } catch (error) {
                Message.error('请求失败');
                isLoadingRef.current = false;
            }
        },
        [team_id, userInfo, parentGroup_id, pagination]
    );

    // 获取企业管理员列表
    const getGroupAdminsList = useCallback(
        async (currentPagination = pagination) => {
            if (isLoadingRef.current) return;
            isLoadingRef.current = true; //加载中
            try {
                if (!group_id) return;

                const { current, pageSize } = currentPagination;
                const offset = (current - 1) * pageSize;

                const res: any = await groupAdminsList({
                    group_id,
                    offset,
                    limit: pageSize,
                });
                let list = res.list || [];
                setTableData(list);
                setPagination((prev) => ({ ...prev, total: list.length || 0 }));
                let member_num = res.list[0] ? res.list[0]?.member_num : 0;
                setMemberNum(member_num);
                isLoadingRef.current = false;
            } catch (error) {
                Message.error('请求失败');
                isLoadingRef.current = false;
            }
        },
        [group_id, pagination]
    );

    // 分页变化处理
    const handleTableChange = (newPagination) => {
        if (!isLoadingRef.current) {
            console.log(newPagination);
            setPagination(newPagination);
            if (team_id) {
                getTeamMemberList(newPagination);
            } else {
                getGroupAdminsList(newPagination);
            }
        }
    };

    const handleStatusChange = async (record) => {
        try {
            const groupId = localStorage.getItem('group_id') || '';
            await teamMemberStatus({
                group_id: groupId,
                team_id: team_id || '',
                user_id: record.user_id,
                status: record.status === 0 ? 1 : 0,
                role: record.role,
            });
            getTeamMemberList();
        } catch (error) {
            Message.error('请求失败');
        }
    };

    // 删除团队成员
    const handleDeleteMember = async (record) => {
        Modal.confirm({
            title: t('accountSettings.content.deleteAccountConfirmContent'),
            okButtonProps: { status: 'danger' },
            onOk: async () => {
                try {
                    const groupId = localStorage.getItem('group_id') || '';
                    await teamDelMember({
                        group_id: groupId,
                        team_id: team_id || '',
                        team_member_ids: [record.id as string],
                    });
                    getTeamMemberList();
                } catch (error) {
                    console.error('Failed to delete member:', error);
                }
            },
        });
    };

    // 删除管理员
    const handleDeleteAdmin = async (record) => {
        if (!group_id || !record.email) return;

        Modal.confirm({
            title: t('accountSettings.content.deleteAccountConfirmContent'),
            okButtonProps: { status: 'danger' },
            onOk: async () => {
                try {
                    await groupDelAdmin({
                        group_id,
                        emails: [record.email],
                    });
                    getGroupAdminsList();
                } catch (error) {
                    Message.error('请求失败');
                }
            },
        });
    };

    // 生成表格列配置
    const generateColumns = (): TableColumnProps[] => {
        // 明确返回 TableColumn 数组
        const baseColumns: TableColumnProps[] = [
            // 声明为 TableColumn 类型
            {
                title: t('accountSettings.content.name'),
                dataIndex: 'name',
            },
            {
                title: t('accountSettings.content.status'),
                dataIndex: 'status',
                render: (status: number) => {
                    if (group_id) return <span>启用</span>;
                    switch (status) {
                        case 0:
                            return <span>启用</span>;
                        case 1:
                            return <span>禁用</span>;
                        default:
                            return <span>只读</span>;
                    }
                },
            },
            {
                title: t('accountSettings.content.role'),
                dataIndex: 'role',
                render: (role: string) => (group_id ? t('accountSettings.content.companyAdmin') : role),
            },
        ];

        // 操作列显示条件
        const canShowOperation = userRole || group_id;
        if (canShowOperation) {
            baseColumns.push({
                title: t('accountSettings.content.opreation'),
                dataIndex: 'opreation',
                render: (_, record) => (
                    <div>
                        {team_id && record.user_id !== userInfo.id ? (
                            <>
                                <span className="text-primary-500 cursor-pointer mr-2" onClick={() => handleStatusChange(record)}>
                                    {record.status === 0 ? t('accountSettings.content.suspend') : t('accountSettings.content.open')}
                                </span>
                                <span className="text-primary-500 cursor-pointer" onClick={() => handleDeleteMember(record)}>
                                    {t('accountSettings.content.delete')}
                                </span>
                            </>
                        ) : !team_id && record.user_id !== userInfo.id ? (
                            <span className="text-primary-500 cursor-pointer" onClick={() => handleDeleteAdmin(record)}>
                                {t('accountSettings.content.delete')}
                            </span>
                        ) : null}
                    </div>
                ),
            });
        }

        return baseColumns;
    };
    const columns = generateColumns();
    // 生成下拉菜单
    const getActionMenu = (record) => (
        <Menu>
            {!group_id && (
                <Menu.Item key="1" onClick={() => handleStatusChange(record)}>
                    {t('accountSettings.content.suspend')}
                </Menu.Item>
            )}
            <Menu.Item key="2" onClick={() => (group_id ? handleDeleteAdmin(record) : handleDeleteMember(record))}>
                {t('accountSettings.content.delete')}
            </Menu.Item>
        </Menu>
    );

    useEffect(() => {
        if (team_id) {
            let role = userInfo.team_infos[team_id] ? userInfo.team_infos[team_id].is_admin : false;
            setUserRole(role);
            getAdmin(role);
            getTeamMemberList(initialPagination);
        } else if (group_id) {
            getGroupAdminsList(initialPagination);
        }
    }, [group_id, team_id]);

    useEffect(() => {
        if (!visible && addFlag) {
            const resetPagination = initialPagination;
            setPagination(resetPagination);
            if (team_id) {
                let role = userInfo.team_infos[team_id] ? userInfo.team_infos[team_id].is_admin : false;
                setUserRole(role);
                getAdmin(role);
                getTeamMemberList(resetPagination);
            } else if (group_id) {
                getGroupAdminsList(resetPagination);
            }
        }
    }, [visible, addFlag]);

    return (
        <>
            <div className="flex items-center mb-3">
                <div className="font-bold text-lg mr-4 overflow-hidden whitespace-nowrap text-ellipsis max-w-[200px]">{title}</div>
                <span className="text-gray-400">
                    {t('accountSettings.content.totalNum')} <span className="text-black">{memberNum}</span>
                </span>
            </div>

            <div className="flex justify-end items-center mb-4">
                {/* <Select placeholder={t('accountSettings.content.status')} style={{ width: 194 }} labelInValue={true}>
                    {rerankModeOptions.map((item) => (
                        <Option key={item.model} value={item.model}>
                            {item.provider}
                        </Option>
                    ))}
                </Select> */}

                {/* {group_id && (
                    <Button icon={<IconPlus />} onClick={() => addTeam()} className="mr-2">
                        {t('accountSettings.content.addTeam')}
                    </Button>
                )} */}
                <Button type="primary" icon={<IconPlus />} onClick={onClose}>
                    {group_id ? t('accountSettings.add.addAdmin') : t('accountSettings.content.addMember')}
                </Button>
            </div>

            <Table
                rowKey={(record) => record.user_id || record.id}
                loading={isLoadingRef.current}
                columns={columns}
                data={tableData}
                pagination={pagination}
                onChange={handleTableChange}
            />
        </>
    );
}
