'use client';
import type { FC, ReactNode } from 'react';
import React, { useState } from 'react';
import classNames from '@/utils/classnames';
import { IconDown, IconUp } from '@arco-design/web-react/icon';

export type IFeaturePanelProps = {
    className?: string;
    headerIcon?: ReactNode;
    title: ReactNode;
    headerRight?: ReactNode;
    collapse?: boolean;
    hasHeaderBottomBorder?: boolean;
    isFocus?: boolean;
    noBodySpacing?: boolean;
    children?: ReactNode;
    isShowTextToSpeech?: boolean;
    childrenHide?: boolean;
};

const FeaturePanel: FC<IFeaturePanelProps> = ({
    className,
    headerIcon,
    title,
    headerRight,
    collapse,
    hasHeaderBottomBorder,
    isFocus,
    noBodySpacing,
    children,
    isShowTextToSpeech,
    childrenHide,
}) => {
    const [isHidden, setIsHidden] = useState(false);

    const handleToggleHide = () => {
        setIsHidden((prev) => !prev);
    };

    return (
        <div
            className={classNames(className, 'py-3 px-4 rounded-xl bg-gray-50', isFocus && 'border border-[#2D0DEE]', noBodySpacing && '!pb-0')}
            style={
                isFocus
                    ? {
                          boxShadow: '0px 4px 8px -2px rgba(16, 24, 40, 0.1), 0px 2px 4px -2px rgba(16, 24, 40, 0.06)',
                      }
                    : {}
            }
        >
            {/* Header */}
            <div className={classNames(hasHeaderBottomBorder && 'border-b border-gray-100')}>
                <div className="flex justify-between items-center gap-x-2 h-6">
                    <div className="flex items-center space-x-1 shrink-0">
                        {headerIcon && <div className="flex items-center justify-center w-4 h-4">{headerIcon}</div>}
                        <div className="text-sm font-semibold text-text-primary">{title}</div>
                    </div>
                    <div className="flex gap-2 items-center ml-auto">{headerRight && <div>{headerRight}</div>}</div>
                    {collapse && (
                        <div className="flex gap-2 items-center cursor-pointer" onClick={handleToggleHide}>
                            {childrenHide && <div>{isHidden ? <IconDown /> : <IconUp />}</div>}
                        </div>
                    )}
                </div>
            </div>
            {/* Body with slide animation (无高度限制) */}
            {children && (
                <div
                    className={classNames('transition-all duration-100')}
                    style={{
                        display: isHidden ? 'none' : 'block',
                        visibility: isHidden ? 'hidden' : 'visible',
                        transform: isHidden ? 'translateY(-10px)' : 'translateY(0)', // 增加轻微位移增强动画感
                    }}
                >
                    {children}
                </div>
            )}
        </div>
    );
};

export default React.memo(FeaturePanel);
