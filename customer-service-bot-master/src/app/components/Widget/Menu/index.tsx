import React, { useState, useCallback, useEffect } from 'react';
import { IconRight } from '@arco-design/web-react/icon';
import { MenuProps, MenuItemProps, MenuSubMenuProps } from './interface';
import './style.css';
import classNames from '@/utils/classnames';

// Menu组件
export const Menu: React.FC<MenuProps> = ({
    children,
    style,
    className,
    width,
    defaultSelectedKeys = [],
    defaultOpenKeys = [],
    selectedKeys: propSelectedKeys,
    openKeys: propOpenKeys,
    collapse,
    accordion = false,
    onClickMenuItem,
    onClickSubMenu,
    // onCollapseChange,
}) => {
    const [selectedKeys, setSelectedKeys] = useState<string[]>(propSelectedKeys || defaultSelectedKeys);
    const [openKeys, setOpenKeys] = useState<string[]>(propOpenKeys || defaultOpenKeys);

    const handleMenuItemClick = useCallback(
        (key: string, event: any, keyPath: string[]) => {
            if (!propSelectedKeys) {
                setSelectedKeys([key]);
            }
            onClickMenuItem?.(key, event, keyPath);
        },
        [onClickMenuItem, propSelectedKeys]
    );

    const handleSubMenuClick = useCallback(
        (key: string, keyPath: string[]) => {
            if (!propOpenKeys) {
                if (accordion) {
                    // 手风琴模式：只保留当前点击的子菜单展开
                    setOpenKeys(openKeys.includes(key) ? [] : [key]);
                } else {
                    // 普通模式：切换当前子菜单的展开/收起状态
                    const newOpenKeys = openKeys.includes(key) ? openKeys.filter((k) => k !== key) : [...openKeys, key];
                    setOpenKeys(newOpenKeys);
                }
            }
            onClickSubMenu?.(key, openKeys, keyPath);
        },
        [accordion, openKeys, onClickSubMenu, propOpenKeys]
    );

    // Menu 组件中的 renderChildren 方法
    const renderChildren = () => {
        return React.Children.map(children, (child, index) => {
            if (!React.isValidElement(child)) return child;

            const key = child.key || `${index}`;
            return React.cloneElement(child, {
                ...child.props,
                key: key,
                _key: key,
                onItemClick: handleMenuItemClick,
                onClick: handleSubMenuClick, // 改为 onClick
                selectedKeys,
                openKeys,
            });
        });
    };

    return (
        <div className={classNames('menu', collapse ? 'menu-collapsed truncate' : '', className)} style={{ ...style, width }}>
            {renderChildren()}
        </div>
    );
};

// MenuItem组件
export const MenuItem: React.FC<
    MenuItemProps & {
        selectedKeys?: string[];
        onItemClick?: (key: string, event: any, keyPath: string[]) => void;
        _key?: string;
        activeClassName?: string;
    }
> = ({
    children,
    style,
    className,
    disabled,
    _key,
    key = _key,
    onClick,
    selectedKeys = [],
    onItemClick,
    wrapper: Wrapper = 'div',
    activeClassName,
}) => {
    const isSelected = key ? selectedKeys.includes(key) : false;

    const handleClick = (e: React.MouseEvent) => {
        if (disabled) return;
        onClick?.(e);
        if (key) {
            onItemClick?.(key, e, [key]);
        }
    };

    return (
        <Wrapper
            className={classNames(
                'menu-item',
                disabled ? 'menu-item-disabled' : '',
                isSelected && `menu-item-selected ${activeClassName}`,
                className
            )}
            style={style}
            onClick={handleClick}
        >
            {children}
        </Wrapper>
    );
};

export const SubMenu: React.FC<
    MenuSubMenuProps & {
        openKeys?: string[];
        selectedKeys?: string[];
        onClick?: (key: string, keyPath: string[]) => void;
        onItemClick?: (key: string, event: any, keyPath: string[]) => void;
        _key?: string;
        // 新增一个属性用于接收包裹组件
        WrapperComponent?: any;
    }
> = ({
    children,
    style,
    className,
    title,
    _key,
    key = _key,
    selectable,
    openKeys = [],
    selectedKeys = [],
    onClick,
    onItemClick,
    WrapperComponent,
    ...rest
}) => {
    const isOpen = key ? openKeys.includes(key) : false;

    const handleTitleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (key) {
            onClick?.(key, [key]);
        }
    };

    const renderChildren = () => {
        return React.Children.map(children, (child, index) => {
            if (!React.isValidElement(child)) return child;

            const childKey = child.key || `${key}-${index}`;
            return React.cloneElement(child, {
                ...child.props,
                key: childKey,
                _key: childKey,
                onItemClick,
                selectedKeys,
                openKeys,
            });
        });
    };
    const renderedChildren = renderChildren();
    const wrappedChildren = WrapperComponent ? <WrapperComponent> {renderedChildren} </WrapperComponent> : renderedChildren;
    return (
        <div className={classNames('menu-submenu', isOpen ? 'menu-submenu-open' : '', className)} style={style}>
            <div className="menu-submenu-title" onClick={handleTitleClick}>
                <span className="menu-submenu-title-content">{title}</span>
                <IconRight className={`menu-submenu-arrow ${isOpen ? 'menu-submenu-arrow-open' : ''}`} />
            </div>
            <div className={`menu-submenu-content ${isOpen ? 'menu-submenu-content-open' : ''}`}>
                {wrappedChildren}
                {/* {renderChildren()} */}
            </div>
        </div>
    );
};
