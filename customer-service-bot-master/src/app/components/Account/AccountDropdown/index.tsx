'use client';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { IconRight } from '@arco-design/web-react/icon';
import { Popover, Message, Radio, Button } from '@arco-design/web-react';

import { PortalFollower, PortalFollowerTrigger, PortalFollowerContent } from '@/app/components/Widget/PortalFollower';
import Avatar from '@/app/components/Widget/Avatar';
import Divider from '@/app/components/Widget/Divider';
import { useAppContext } from '@/context/AppContext';
import { useModalContext } from '@/context/ModalContext';
import { clearToken } from '@/common/auth';
import { useRouter } from 'next/navigation';
import style from './style.module.css';
import { teamList, groupList } from '@/services/user';
import { group } from 'console';
import { LOCAL_USER_TOKEN } from '@/common/constants';
import { useUm } from '@/hooks/useUm';

interface SelectGroup {
    group_id?: string;
    group_name?: string;
}
interface SelectTeam {
    team_id?: string;
    name?: string;
}

export default function AccountDropdown() {
    const { t } = useTranslation();
    const router = useRouter();
    const { userInfo, setSelectGoupId, setSelectTeamId } = useAppContext();
    const { setShowAccountSettingModal } = useModalContext();
    const [groupData, setGroupData] = useState([]);
    const [selectGroup, setSelectGroup] = useState<SelectGroup>({});
    const [open, setOpen] = useState(false);
    const [teamDataList, setTeamDataList] = useState([]);
    const [selectTeam, setSelectTeam] = useState<SelectTeam>({});
    const onClickTrigger = () => {
        setOpen(!open);
    };

    const onClickUserInfo = () => {
        setOpen(false);
        router.push('/setting/AccountSetting');
        // setShowAccountSettingModal({ payload: 'members' });
    };

    const onClickWorkSpace = (item) => {
        setSelectGroup(item);
        localStorage.setItem('group_id', item.group_id);
        localStorage.setItem('team_id', '');
        setSelectGoupId(item.group_id);
        getTeamList(item.group_id, 0, 100);
    };
    const onClickTeam = (item) => {
        setSelectTeam(item);
        localStorage.setItem('team_id', item.team_id);
        setSelectTeamId(item.team_id);
    };

    const onClickSetting = () => {
        setOpen(false);
        // setShowAccountSettingModal({ payload: 'account' });
    };

    const onClickLanguage = () => {
        setOpen(false);
        setShowAccountSettingModal({ payload: 'language' });
    };
    const { loginOut }  = useUm()
    const onLogout = () => {
        // 判断登录态是否为um登录
        let token = localStorage.getItem(LOCAL_USER_TOKEN)
        
        let userInfo:{payload:{tp?:string}} = JSON.parse(atob(token.split('.')[1]))
        if (userInfo && userInfo.payload && userInfo.payload.tp === 'um') {
            clearToken();
            sessionStorage.clear()
            localStorage.clear();
            loginOut()
        }else {
            clearToken();
            sessionStorage.clear()
            // 清空持久缓存， 包括group_id team_id
            localStorage.clear();
            router.replace('/login');

        }
        
    };
    function groupListLoad() {
        let list = [];
        for (let key in userInfo.group_infos) {
            if (key) {
                list.push(userInfo.group_infos[key]);
            }
        }
        if (list.length < 1) return;
        setGroupData(list);
        let groupId = localStorage.getItem('group_id');
        if (groupId && list.find((item) => item.group_id === groupId)) {
            const arr = list.find((item) => item.group_id === groupId);
            setSelectGroup(arr);
            setSelectGoupId(groupId);
            getTeamList(groupId, 0, 100);
        } else {
            if (list[0] && list[0].group_id) {
                setSelectGroup(list[0]);
                localStorage.setItem('group_id', list[0].group_id);
                setSelectGoupId(list[0].group_id);
                getTeamList(list[0].group_id, 0, 100);
            }
        }
    }
    const getTeamList = (group_id: string, offset: number, limit: number) => {
        setTeamDataList([]);
        teamList({
            group_id: group_id,
            offset,
            limit,
        }).then((res: any) => {
            setTeamDataList(res.list);

            let teamId = localStorage.getItem('team_id');
            if (teamId && res.list.find((item) => item.team_id === teamId)) {
                const arr = res.list.find((item) => item.team_id === teamId);
                setSelectTeam(arr);
                setSelectTeamId(teamId);
            } else {
                setSelectTeam(res.list[0]);
                localStorage.setItem('team_id', res.list[0]?.team_id);
                setSelectTeamId(res.list[0]?.team_id);
            }
        });
    };
    useEffect(() => {
        groupListLoad();
    }, []);
    return (
        <PortalFollower placement="right-start" open={open} onOpenChange={setOpen} offset={8}>
            <PortalFollowerTrigger onClick={onClickTrigger} className={style.dropdownTrigger}>
                <Avatar name={userInfo?.name || '-'} size={32} />
            </PortalFollowerTrigger>
            <PortalFollowerContent className={style.dropdownContent}>
                <div className="flex flex-col">
                    <div className={style.dropdownMenu} onClick={onClickUserInfo}>
                        <Avatar name={userInfo?.name || '-'} size={32} />
                        <div className="flex flex-col ml-2">
                            <div className="w-[136px] text-sm font-medium truncate">{userInfo?.name}</div>
                            <div className="w-[136px] text-xs text-gray-500 truncate">{userInfo?.email}</div>
                        </div>
                        <IconRight className="ml-auto text-gray-550" />
                    </div>
                    <Divider />
                    <div className={style.dropdownMenu}>
                        <Popover
                            trigger="click"
                            position="right"
                            content={
                                <div className='overflow-y-auto  max-h-[600px]'>
                                    {
                                        groupData.map((item, index) => (
                                            <div
                                                key={index}
                                                className={`cursor-pointer pb-1 pt-1 pl-3 pr-3 rounded-md ${
                                                    item.group_id == selectGroup?.group_id && 'bg-primary-50 text-primary-600'
                                                }`}
                                                onClick={() => onClickWorkSpace(item)}
                                            >
                                                {item.group_name}
                                            </div>
                                        ))
                                    }
                                </div>
                            }
                        >
                            <div className="w-full flex justify-between items-center">
                                <span>{(selectGroup && selectGroup.group_name) || '请选择企业'}</span>
                                <div className="flex-shrink-0">
                                    <span className="text-xs"> {t('accountSettings.content.company')} </span>
                                    <IconRight className="ml-auto text-gray-550" />
                                </div>
                            </div>
                        </Popover>
                    </div>
                    <Divider />
                    <div className={style.dropdownMenu}>
                        <Popover
                            trigger="click"
                            position="right"
                            content={
                                <div className='overflow-y-auto  max-h-[600px]'>
                                    {
                                        teamDataList.map((item, index) => (
                                            <div
                                                key={index}
                                                className={`cursor-pointer pb-1 pt-1 pl-3 pr-3 rounded-md overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px] ${
                                                    item.team_id == selectTeam.team_id && 'bg-primary-50 text-primary-600'
                                                }`}
                                                onClick={() => onClickTeam(item)}
                                            >
                                                {item.name}
                                            </div>
                                        ))
                                    }
                                </div> 
                            }
                        >
                            <div className="w-full flex justify-between items-center ">
                                <span className="overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px]">
                                    {(selectTeam && selectTeam.name) || '请选择团队'}
                                </span>
                                <div className="flex-shrink-0">
                                    <span className="text-xs">{t('accountSettings.content.team')}</span>
                                    <IconRight className="ml-auto text-gray-550 " />
                                </div>
                            </div>
                        </Popover>
                    </div>
                    <Divider />
                    <div className={style.dropdownMenu} onClick={onClickLanguage}>
                        {t('common.settings.language')}
                    </div>
                    {/* <div className={style.dropdownMenu} onClick={onClickSetting}>
                        {t('common.userProfile.settings')}
                    </div> */}
                    <Divider />
                    <div className={style.dropdownMenu} onClick={onLogout}>
                        {t('common.userProfile.logout')}
                    </div>
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
}
