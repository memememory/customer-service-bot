'use client';

import { ReactNode } from 'react';
import classNames from '@/utils/classnames';

const ContentHeader = ({ className, moduleTitle, children }: { className?: string; moduleTitle: string; children?: ReactNode }) => {
    return (
        <div className={classNames('flex justify-between items-center h-8 bg-white', className)}>
            <h1 className="text-base font-semibold text-[#252525] m-0 text-[22px]">{moduleTitle}</h1>
            <div className="flex">{children}</div>
        </div>
    );
};

export default ContentHeader;
