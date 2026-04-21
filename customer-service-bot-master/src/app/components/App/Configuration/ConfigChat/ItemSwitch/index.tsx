'use client';
import type { FC, ReactNode } from 'react';
import React, { useState } from 'react';
import { Switch, Tooltip } from '@arco-design/web-react';
import classNames from '@/utils/classnames';
import { IconQuestionCircle } from '@arco-design/web-react/icon';

export type IFeaturePanelProps = {
    className?: string;
    width?: string;
    title: ReactNode;
    tip: ReactNode;
    children?: ReactNode;
    leftChildren?: ReactNode;
};

const Item: FC<IFeaturePanelProps> = ({ className, width, title, tip, children, leftChildren }) => {
    return (
        <div className={classNames(className, 'flex items-start')}>
            <div className={classNames(width, 'flex items-center justify-between flex-shrink-0')}>
                <div className="flex items-center ">
                    <span className="text-sm leading-[22px] text-text-primary">{title}</span>
                    <Tooltip position="bottom" trigger="hover" content={tip}>
                        <IconQuestionCircle className="w-4 h-4 ml-2 text-[#93A3BC]" />
                    </Tooltip>
                </div>
                {leftChildren && <div className="flex items-center ml-2">{leftChildren}</div>}
            </div>
            {children && <div className="ml-4 leading-[22px] text-text-primary">{children}</div>}
        </div>
    );
};

export default React.memo(Item);
