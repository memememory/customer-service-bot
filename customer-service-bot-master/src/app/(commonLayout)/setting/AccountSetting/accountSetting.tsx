'use client';
import { useTranslation } from 'react-i18next';
import { IconUserGroup, IconPlus, IconCodeSandbox } from '@arco-design/web-react/icon';
import Avatar from '@/app/components/Widget/Avatar';
import { useAppContext } from '@/context/AppContext';
import { Menu, MenuItem, SubMenu } from '@/app/components/Widget/Menu';
import { useState, useEffect, useRef } from 'react';
import TeamDetail from './teamDetail';
import GroupDetail from './groupDetail';
import UserDetail from './userDetail';
import Service from './service';
import ModelManage from './modelManage';
import AddGroup from './addGroup';
import { teamList, groupList } from '@/services/user';

interface groupInfo {
    group_id?: string;
    group_name?: string;
    is_admin?: Boolean;
}

export default function AccountSetting() {
    const { t } = useTranslation();
    const { userInfo, selectGoupId, setSelectGoupId } = useAppContext();
    const [selectedKeys, setSelectedKeys] = useState('user');
    const [parentGroupId, setParentGroupId] = useState(''); // 超级管理员 需要保存当前企业id
    const [teamName, setTeamName] = useState('');
    const [menuList, setMenuList] = useState([]);
    const [offset, setOffset] = useState(0);
    const [total, setTotal] = useState(0);
    const [groupMenuList, setGroupMenuList] = useState([]);
    const [add, setAdd] = useState('');
    const [detailShow, setDetailShow] = useState(true); // 详情显示列表
    const [groupInfoDetail, setGroupInfoDetail] = useState<groupInfo>({}); // 当前选中企业信息
    const textEllipsis = 'overflow-hidden whitespace-nowrap text-ellipsis';
    // const changeSelect = (item: string) => {
    //     setSelectedKeys(item);
    //     console.log(selectedKeys);
    // };

    function getGroupList() {
        groupList().then((res) => {
            setGroupMenuList(res.list);
        });
    }
    function getTeamList(group_id: string, offset: Number) {
        teamList({
            group_id: group_id,
            offset: offset,
            limit: 10,
        }).then((res) => {
            if (offset === 0) {
                setMenuList(res.list);
            } else {
                setMenuList([...menuList, ...res.list]);
            }
            setIsLoading(false);
            setTotal(res.total);
        });
    }
    function clickGroup(item) {
        if (item.id === selectedKeys) {
            return;
        }
        setTeamName(item.name);
        getTeamList(item.id, 0);
        setSelectedKeys(item.id);
        setDetailShow(true);
        setMenuList([]);
        setParentGroupId(item.id);
        console.log(item.id);
    }
    function clickTeam(item) {
        if (item.team_id === selectedKeys) {
            return;
        }
        // if (userInfo.is_super_admin) {
        //     console.log(parentGroupId);
        //     setParentGroupId(selectedKeys);
        // }
        setTeamName(item.name);
        setSelectedKeys(item.team_id);
        setDetailShow(false);
    }
    function clickUser(item) {
        if (item === 'user' || item === 'service' || item === 'modelManage') {
            setSelectedKeys(item);
        }
    }
    function addGroupSuccess() {
        setAdd('');
        getGroupList();
    }
    function addTeamSuccess() {
        setAdd('');
        let groupId = userInfo.is_super_admin ? selectedKeys : localStorage.getItem('group_id'); // 超管使用选中的，企业管理员用全局的
        getTeamList(groupId, 0);
    }
    // 模拟加载新数据的函数
    const loadMoreData = () => {
        if (total <= menuList.length) {
            return;
        }
        setIsLoading(true);
        setOffset(offset + 10);
        getTeamList(selectedKeys, offset + 10);
    };

    useEffect(() => {
        if (selectGoupId) {
            if (!userInfo.is_super_admin) {
                getTeamList(selectGoupId, 0);
            }
            setGroupInfoDetail(userInfo.group_infos[selectGoupId]);
            console.log(userInfo.group_infos[selectGoupId]);
        }
    }, [selectGoupId]);
    useEffect(() => {
        if (userInfo.is_super_admin) {
            getGroupList();
        }
    }, []);
    // 标记是否正在加载数据
    const [isLoading, setIsLoading] = useState(false);

    // 定义包裹组件
    const CustomWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
        const wrapperRef = useRef<HTMLDivElement>(null);
        useEffect(() => {
            const wrapper = wrapperRef.current;
            if (wrapper) {
                const handleScroll = () => {
                    const { scrollTop, clientHeight, scrollHeight } = wrapper;
                    if (scrollTop + clientHeight >= scrollHeight - 20) {
                        loadMoreData();
                    }
                };
                wrapper.addEventListener('scroll', handleScroll);
                return () => {
                    wrapper.removeEventListener('scroll', handleScroll);
                };
            }
        }, [isLoading]);
        return (
            <div ref={wrapperRef} className="custom-wrapper" style={{ overflowY: 'auto', maxHeight: '300px' }}>
                {children}
            </div>
        );
    };
    const GroupWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
        return (
            <div className="custom-wrapper" style={{ overflowY: 'auto', maxHeight: '300px' }}>
                {children}
            </div>
        );
    };

    return (
        <>
            <div className="flex h-full">
                {/* 左侧菜单 */}
                <div className="w-[240px] h-full p-6 pb-30 relative text-sm border-r overflow-y-auto">
                    <Menu defaultOpenKeys={['1']} defaultSelectedKeys={[selectedKeys]} onClickMenuItem={clickUser}>
                        <MenuItem key="user">
                            <div className="flex items-center">
                                <Avatar name={userInfo?.name || '-'} size={24} />
                                <span className="ml-2">{userInfo?.name}</span>
                            </div>
                        </MenuItem>
                        {userInfo.is_super_admin && (
                            <SubMenu
                                key="1"
                                title={
                                    <div className="flex items-center pl-1">
                                        <IconUserGroup className="mr-2 w-5 h-5" />
                                        {t('accountSettings.content.company')}
                                    </div>
                                }
                                WrapperComponent={GroupWrapper}
                            >
                                {groupMenuList.map((item, index) => (
                                    <MenuItem
                                        key={item.id}
                                        className={textEllipsis}
                                        style={{ lineHeight: '24px', paddingLeft: '52px' }}
                                        onClick={() => clickGroup(item)}
                                    >
                                        {item.name}
                                    </MenuItem>
                                ))}
                            </SubMenu>
                        )}
                        <SubMenu
                            key="2"
                            title={
                                <div className="flex items-center pl-1">
                                    <IconUserGroup className="mr-2 w-5 h-5" />
                                    {t('accountSettings.content.team')}
                                </div>
                            }
                            WrapperComponent={CustomWrapper}
                        >
                            {menuList.map((item, index) => (
                                <MenuItem
                                    key={item.team_id}
                                    className={textEllipsis}
                                    style={{ lineHeight: '24px', paddingLeft: '52px' }}
                                    onClick={() => clickTeam(item)}
                                >
                                    {item.name}
                                </MenuItem>
                            ))}
                        </SubMenu>
                        <MenuItem key="service">
                            <div className="flex items-center">
                                <IconUserGroup className="mr-2 w-5 h-5" />
                                {t('accountSettings.seats.manage')}
                            </div>
                        </MenuItem>
                        {groupInfoDetail.is_admin && (
                            <MenuItem key="modelManage">
                                <div className="flex items-center">
                                    <IconCodeSandbox className="mr-2 w-5 h-5" />
                                    {t('accountSettings.model.manage')}
                                </div>
                            </MenuItem>
                        )}
                    </Menu>
                    <div className="mt-4  absolute bottom-6 left-6 right-6">
                        {userInfo.is_super_admin && (
                            <div
                                className="flex justify-center items-center h-10 border border-primary-600 rounded-md
                     text-primary-600 cursor-pointer mt-4"
                                onClick={() => setAdd('addGroup')}
                            >
                                <IconPlus className="w-4 h-4 mr-2" />
                                {t('accountSettings.content.addGroup')}
                            </div>
                        )}
                        {!userInfo.is_super_admin && groupInfoDetail.is_admin && (
                            <div
                                className="flex justify-center items-center h-10 border border-primary-600 rounded-md
                     text-primary-600 cursor-pointer mt-4"
                                onClick={() => setAdd('addTeam')}
                            >
                                <IconPlus className="w-4 h-4 mr-2" />
                                {t('accountSettings.content.addTeam')}
                            </div>
                        )}
                    </div>
                </div>
                {/* 右侧内容区 */}
                {add === 'addGroup' && <AddGroup source={add} onClose={() => setAdd('')} onSuccess={addGroupSuccess} />}
                {add === 'addTeam' && <AddGroup source={add} group_id={selectedKeys} onClose={() => setAdd('')} onSuccess={addTeamSuccess} />}
                {selectedKeys === 'user' && <UserDetail />}
                {selectedKeys === 'service' && <Service />}
                {selectedKeys === 'modelManage' && <ModelManage />}
                {selectedKeys !== 'user' && selectedKeys !== 'service' && selectedKeys !== 'modelManage' && (
                    <div className="flex-1 p-6">
                        {detailShow ? (
                            <GroupDetail group_id={selectedKeys} title={teamName} openAddTeam={() => setAdd('addTeam')} />
                        ) : (
                            <TeamDetail team_id={selectedKeys} parentGroup_id={parentGroupId} title={teamName} />
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
