'use client';

import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { Dropdown, Menu } from '@arco-design/web-react';
import classNames from '@/utils/classnames';
import Avatar from '@/app/components/Widget/Avatar';
import ToggleLanguage from './ToggleLanguage';
import { IconDown } from '@arco-design/web-react/icon';

import { clearToken } from '@/common/auth';
import { useAppContext } from '@/context/AppContext';

import HeaderWrapper from './HeaderWrapper';
import style from './style.module.css';

export default function Header() {
    const { t } = useTranslation();
    const router = useRouter();
    const { userInfo } = useAppContext();

    const onLogout = () => {
        clearToken();
        router.replace('/login');
    };

    const avatarDropList = (
        <Menu style={{ width: 100 }}>
            <Menu.Item style={{ textAlign: 'center' }} key="settings">
                {t('common.userProfile.settings')}
            </Menu.Item>
            <Menu.Item style={{ textAlign: 'center' }} key="logout" onClick={onLogout}>
                {t('common.userProfile.logout')}
            </Menu.Item>
        </Menu>
    );

    return (
        <HeaderWrapper>
            <div className={style.header}>
                <div className={style['header-left']}>
                    <div className={classNames(style['header-logo'], 'w-8 h-8 mr-3 rounded-full bg-sky-150')}></div>
                    <div className="text-base leading-8 text-slate-900">Conversational AI</div>
                </div>
                <div className={style['header-right']}>
                    <ToggleLanguage />
                    <Dropdown droplist={avatarDropList} trigger="click" position="br">
                        <div className="flex h-[36px] pl-1 pr-2 items-center justify-between cursor-pointer rounded-full duration-300 hover:bg-zinc-150">
                            <Avatar name={userInfo?.name || '-'} size={32} />
                            <div className="ml-3 mr-1 max-w-24 truncate">{userInfo?.name || '-'}</div>
                            <IconDown className="ml-auto" />
                        </div>
                    </Dropdown>
                </div>
            </div>
        </HeaderWrapper>
    );
}
