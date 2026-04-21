'use client';

import { ReactNode } from 'react';
import classNames from '@/utils/classnames';

const ContentSpace = ({ children, className }: { children: ReactNode; className?: string }) => {
    return (
        <div className={classNames('grid content-start grow shrink-0 gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4', className)}>
            {children}
        </div>
    );
};

export default ContentSpace;
