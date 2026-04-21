import type { FC, ReactNode } from 'react';
import { useState } from 'react';
import { IconDown } from '@arco-design/web-react/icon';
import classNames from '@/utils/classnames';
import { useCollapse } from './CollapseContext';

type CollapseCardItemProps = {
    className?: string;
    header: ReactNode;
    name: string;
    children: ReactNode;
    maxHeight?: number;
};

const CollapseCardItem: FC<CollapseCardItemProps> = ({ className, header, name, children, maxHeight = 300 }) => {
    const { activeKeys, defaultActiveKey, onChange } = useCollapse();
    const [innerActiveKeys, setInnerActiveKeys] = useState(defaultActiveKey);

    // 如果有activeKeys则使用受控模式,否则使用非受控模式
    const keys = activeKeys || innerActiveKeys;
    const active = Array.isArray(keys) ? keys.includes(name) : keys === name;

    const handleClick = () => {
        if (Array.isArray(keys)) {
            // 如果是数组,则切换当前key的存在状态
            const newKeys = active ? keys.filter((key) => key !== name) : [...keys, name];
            if (activeKeys) {
                onChange(newKeys);
            } else {
                setInnerActiveKeys(newKeys);
                onChange(newKeys);
            }
        } else {
            // 如果是单个值,则在当前值和空值之间切换
            const newKey = active ? '' : name;
            if (activeKeys) {
                onChange(newKey);
            } else {
                setInnerActiveKeys(newKey);
                onChange(newKey);
            }
        }
    };

    return (
        <div className={classNames('border border-gray-100 rounded-lg bg-white', className)}>
            <div className="flex items-center justify-between p-4 cursor-pointer" onClick={handleClick}>
                <div className="flex-1 mr-2 text-sm font-medium text-neutral-950 truncate">{header}</div>
                <div className="text-gray-850">
                    <div className={classNames('transition-transform duration-200', active ? 'rotate-180' : 'rotate-0')}>
                        <IconDown />
                    </div>
                </div>
            </div>
            <div className={classNames('overflow-hidden transition-all duration-200')} style={{ maxHeight: active ? `${maxHeight}px` : 0 }}>
                <div className="px-4 pb-4">{children}</div>
            </div>
        </div>
    );
};

export default CollapseCardItem;
