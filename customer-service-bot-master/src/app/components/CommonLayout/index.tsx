'use client';

import React, { createContext, createRef, useContext, useRef, useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { usePathname } from 'next/navigation';
import { AiFillRobot } from 'react-icons/ai';
import { IoMdBookmarks } from 'react-icons/io';
import { MdOutlinePhone } from 'react-icons/md';
import Image from 'next/image';

// import Header from '@/app/components/Header';
import AccountDropdown from '@/app/components/Account/AccountDropdown';
import SideMenu from '@/app/components/SideMenu';

import SystemIcon from '@/assets/logo/logo-site.png';
import IconRobotAdd from '@/assets/icons/robotAdd.svg';
import IconBook from '@/assets/icons/book.svg';
import { Watermark } from '@arco-design/web-react';
import type { ReactNode } from 'react';
import { useAppContext } from '@/context/AppContext';
export type CommonLayoutContextValue = {
    layoutContentRef: React.RefObject<HTMLDivElement>;
};

const LayoutContext = createContext<CommonLayoutContextValue>({
    layoutContentRef: createRef(),
});

export const LayoutContextProvider = ({ children }: { children: ReactNode }) => {
    const { t } = useTranslation();
    const pathname = usePathname();
    const { userInfo } = useAppContext();
    const menuWidth = 80;
    const paddingTop = 60;
    const paddingStyle = { paddingLeft: menuWidth };

    const layoutContentRef = useRef<HTMLDivElement>(null);

    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

    const menuItems = [
        {
            key: 'app',
            pathname: 'app/list',
            icon: <AiFillRobot className="size-5" />,
            title: t('common.menus.apps'),
        },
        {
            key: 'datasets',
            pathname: 'datasets',
            icon: <IoMdBookmarks className="size-5" />,
            title: t('common.menus.datasets'),
        },
        {
            key: 'call-center',
            pathname: 'call-center/strategy',
            icon: <MdOutlinePhone className="size-5" />,
            title: t('callCenter.menu.callCenter'),
        },
    ];

    const onClickMenuItem = (pathname: string) => {
        if (selectedKeys.includes(pathname)) return;
        setSelectedKeys([pathname]);
    };

    function updateMenuStatus() {
        const pathKeys = pathname.split('/');
        const newSelectedKeys: string[] = [];
        while (pathKeys.length > 0) {
            const currentRouteKey = pathKeys.join('/');
            const menuKey = currentRouteKey.replace(/^\//, '');
            newSelectedKeys.push(menuKey);

            // const menuType = menuMap.current.get(menuKey);
            // if (menuType && menuType.menuItem) {
            //     newSelectedKeys.push(menuKey);
            // }
            // if (menuType && menuType.subMenu && !openKeys.includes(menuKey)) {
            //     newOpenKeys.push(menuKey);
            // }
            pathKeys.pop();
        }
        setSelectedKeys(newSelectedKeys);
    }

    useEffect(() => {
        updateMenuStatus();
    }, [pathname]);

    return (
        <Watermark
            // content={userInfo.name}
            className="flex justify-between h-full"
            zIndex="99999"
            gap={[200, 200]}
            fontStyle={{ color: 'rgba(0, 0, 0, 0.12)', fontSize: '14px' }}
        >
            <div className="flex flex-col w-[100px] h-full py-2 bg-primary-50">
                <div className="flex flex-col items-center gap-1 mt-4 mb-6">
                    {/* <img src={process.env.NEXT_PUBLIC_PATH + '/images/logo.png'} width={27} height={33} alt="logo" /> */}
                    {/* <Logo /> */}
                    {/* <Image src={SystemIcon} alt="logo" width={36} height={36} /> */}
                    <div className="text-sm font-bold text-primary-600">
                        <span className="text-xl">Ø</span>
                        <span>rchestra</span>
                    </div>
                </div>
                <SideMenu selectedKeys={selectedKeys} menuItems={menuItems} onClickMenuItem={onClickMenuItem} />
                <AccountDropdown />
            </div>
            <div className="pr-2 py-2 flex-1 h-full">{children}</div>
        </Watermark>
    );
};

export const useLayoutContext = () => useContext(LayoutContext);

export default useLayoutContext;
