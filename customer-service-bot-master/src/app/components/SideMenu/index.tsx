import type { FC } from 'react';
import Link from 'next/link';

import classNames from '@/utils/classnames';

import './style.css';

type MenuOption = {
    key: string;
    pathname: string;
    title: string;
    icon?: React.ReactNode;
};

type SideMenuProps = {
    className?: string;
    selectedKeys: string[];
    onClickMenuItem: (v: string) => void;
    menuItems: MenuOption[];
};

const SideMenu: FC<SideMenuProps> = ({ className, selectedKeys, menuItems, onClickMenuItem }) => {
    return (
        <div className={classNames(className, 'layout-side-menu grow')}>
            <div className={classNames('layout-side-menu-list', 'flex flex-col gap-2')}>
                {menuItems.map((option) => (
                    <Link
                        className={classNames(
                            'flex items-center justify-center px-2 py-2 rounded-md hover:bg-primary-100 hover:shadow-xs transition-all duration-200 ease-in-out',
                            selectedKeys.includes(option.key) && 'bg-white shadow-xs text-primary-600 cursor-pointer'
                        )}
                        href={`/${option.pathname}`}
                        title={option.title}
                    >
                        <div
                            key={option.key}
                            onClick={() => onClickMenuItem(option.pathname)}
                            className="flex items-center justify-center gap-1.5 w-full text-xs"
                        >
                            <i className={classNames('menu-icon text-gray-600', selectedKeys.includes(option.key) && 'active')}>{option.icon}</i>
                            <span className="w-full truncate leading-5">{option.title}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default SideMenu;
