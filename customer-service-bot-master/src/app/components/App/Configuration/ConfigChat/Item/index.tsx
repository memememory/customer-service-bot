'use client';
import type { FC, ReactNode } from 'react';
import React, { useState } from 'react';
import classNames from '@/utils/classnames';
import { IconDown, IconUp } from '@arco-design/web-react/icon';

export type IFeaturePanelProps = {
    className?: string;
    title: ReactNode;
    children?: ReactNode;
};

const Item: FC<IFeaturePanelProps> = ({ className, title, children }) => {
    const [isHidden, setIsHidden] = useState(false);

    const handleToggleHide = () => {
        setIsHidden((prev) => !prev);
    };

    return (
        <div className={classNames(className)}>
            <div className="flex items-center h-[22px]">
                {/* <div className="flex mr-2 items-center cursor-pointer" onClick={handleToggleHide}>
                    <div>{isHidden ? <IconDown /> : <IconUp />}</div>
                </div> */}
                <div className="text-sm font-semibold text-text-primary cursor-pointer" onClick={handleToggleHide}>
                    {title}
                </div>
            </div>
            {children && (
                <div
                    className={classNames('transition-all duration-100')}
                    style={{
                        display: isHidden ? 'none' : 'block',
                        visibility: isHidden ? 'hidden' : 'visible',
                        transform: isHidden ? 'translateY(-10px)' : 'translateY(0)',
                    }}
                >
                    {children}
                </div>
            )}
        </div>
    );
};

export default React.memo(Item);
