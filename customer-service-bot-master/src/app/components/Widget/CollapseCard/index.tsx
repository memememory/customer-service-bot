import type { FC, ReactNode } from 'react';
import CollapseContext from './CollapseContext';

type ActiveKey = string | string[];

type CollapseCardProps = {
    children: ReactNode;
    className?: string;
    onChange?: (key: ActiveKey) => void;
    defaultActiveKey?: ActiveKey;
    activeKeys?: ActiveKey;
};

const CollapseCard: FC<CollapseCardProps> = ({ children, className, onChange, activeKeys, defaultActiveKey }) => {
    return (
        <CollapseContext.Provider value={{ activeKeys: activeKeys, defaultActiveKey, onChange }}>
            <div className={className}>{children}</div>
        </CollapseContext.Provider>
    );
};

export default CollapseCard;
