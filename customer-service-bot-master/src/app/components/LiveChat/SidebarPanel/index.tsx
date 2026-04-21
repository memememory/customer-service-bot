'use client';
import { useTranslation } from 'react-i18next';
import { Switch, Select, Popover } from '@arco-design/web-react';
const Option = Select.Option;
import { IconRight, IconPoweroff } from '@arco-design/web-react/icon';
import Divider from '@/app/components/Widget/Divider';
import { PortalFollower, PortalFollowerTrigger, PortalFollowerContent } from '@/app/components/Widget/PortalFollower';
import ChatList from '../ChatList';
import { ChatDataContext } from '../ChatWrapper';
import { useEffect, useContext, useState } from 'react';
import { setWorkStatus, agentLogout, agentDel, agentChangestatus } from '@/services/user';
import Avatar from '@/app/components/Widget/Avatar';
import style from '@/app/components/Account/AccountDropdown/style.module.css';
import { clearToken } from '@/common/auth';
import { useRouter } from 'next/navigation';

const SidebarPanel = () => {
    const { t } = useTranslation();
    const { userInfo, work, setWork } = useContext(ChatDataContext);
    const [checkUser, setCheckUser] = useState(null);

    const router = useRouter();
    const onChangeWork = (checked: boolean) => {
        let data = {
            status: checked ? 'at_work' : 'at_break',
        };
        setWorkStatus(data).then((res) => {});
        setWork(checked);
    };
    const [open, setOpen] = useState(false);
    const onClickTrigger = () => {
        setOpen(!open);
    };
    const onLogout = () => {
        agentLogout().then((res) => {});
        clearToken();
        sessionStorage.clear();
        router.replace('/serviceLogin');
    };
    const onClickUser = (item) => {
        setCheckUser(item);
    };
    useEffect(() => {
        setCheckUser(userInfo[0]);
    }, [userInfo]);
    return (
        <div className="flex flex-col min-w-[300px] w-1/6 h-full pr-4">
            <div className="flex items-center h-12">
                {/* <div className="h-8 flex items-center justify-center">
                    <img src={process.env.NEXT_PUBLIC_PATH + '/images/logo.png'} width={27} height={32} alt="logo" />
                </div> */}
                <div className="text-base font-bold text-neutral-950">AI Chatbot</div>
            </div>
            <div className="flex items-center justify-between h-6 mt-4">
                <div className="text-base font-bold text-neutral-950">Customer Service</div>
                <Switch
                    size="small"
                    checked={work}
                    onChange={onChangeWork}
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                    }}
                />
            </div>
            {/* <div className="flex items-center justify-between h-8 mt-4">
                <div className="text-sm font-normal text-primary-600">Queue: 200</div>
                <div className="relative flex-1 h-8 px-2 py-[5px] ml-4 rounded-md bg-white">
                    <input type="text" className="w-full h-full" placeholder="Search" />
                    <IconSearch className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-gray-550 cursor-pointer" />
                </div>
            </div> */}
            <ChatList />
            {checkUser && (
                <div className="flex items-center border-t pt-3">
                    <PortalFollower placement="right-start" open={open} onOpenChange={setOpen} offset={8}>
                        <PortalFollowerTrigger onClick={onClickTrigger} className="cursor-pointer ">
                            <Avatar name={checkUser?.user_name || '-'} size={32} />
                        </PortalFollowerTrigger>
                        <PortalFollowerContent className={style.dropdownContent}>
                            <div className="flex flex-col">
                                <div className={style.dropdownMenu}>
                                    <Avatar name={checkUser?.user_name || '-'} size={32} />
                                    <div className="flex flex-col ml-2">
                                        <div className="w-[136px] text-sm font-medium truncate">{checkUser?.user_name}</div>
                                        <div className="w-[136px] text-xs text-gray-500 truncate">{checkUser?.user_id}</div>
                                    </div>
                                </div>
                                <Divider />
                                <div className={style.dropdownMenu}>
                                    <Popover
                                        trigger="click"
                                        position="right"
                                        content={userInfo.map((item, index) => (
                                            <div
                                                key={index}
                                                className={`cursor-pointer pb-1 pt-1 pl-3 pr-3 rounded-md overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px] ${
                                                    item.bot_id == checkUser.bot_id && 'bg-primary-50 text-primary-600'
                                                }`}
                                                onClick={() => onClickUser(item)}
                                            >
                                                {item.bot_name}
                                            </div>
                                        ))}
                                    >
                                        <div className="w-full flex justify-between items-center ">
                                            <span className="overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px]">
                                                {(checkUser && checkUser.bot_name) || '请选择bot'}
                                            </span>
                                            <div className="flex-shrink-0">
                                                <IconRight className="ml-auto text-gray-550 " />
                                            </div>
                                        </div>
                                    </Popover>
                                </div>
                                <Divider />
                                <div className={style.dropdownMenu} onClick={onLogout}>
                                    {t('common.userProfile.logout')}
                                </div>
                            </div>
                        </PortalFollowerContent>
                    </PortalFollower>
                    <div className=" ml-3">{checkUser?.user_name}</div>
                </div>
            )}
        </div>
    );
};

export default SidebarPanel;
