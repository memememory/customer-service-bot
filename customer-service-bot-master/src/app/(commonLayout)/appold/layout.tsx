'use client';

import type { FC } from 'react';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';

import PageContent from '@/app/components/CommonLayout/PageContent';

export type IAppPageLayout = {
    children: React.ReactNode
}

const AppPageLayout: FC<IAppPageLayout> = ({ children }) => {
    const router = useRouter();
    return (
        <>
            {children}
        </>
    )
}

export default AppPageLayout
