'use client';

import { ReactNode, RefObject, forwardRef } from 'react';
import classNames from '@/utils/classnames';

const PageContent = forwardRef<HTMLDivElement, { className?: string; children: ReactNode }>(({ className, children }, ref) => {
    return (
        <div ref={ref} className={classNames('relative flex flex-col h-full rounded-[10px] bg-white shadow-md', className)}>
            {children}
        </div>
    );
});

PageContent.displayName = 'PageContent';

export default PageContent;
