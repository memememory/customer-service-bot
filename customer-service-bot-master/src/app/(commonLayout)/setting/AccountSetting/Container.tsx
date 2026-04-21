'use client';

import { useRef } from 'react';

import PageContent from '@/app/components/CommonLayout/PageContent';
import ContentHeader from '@/app/components/CommonLayout/ContentHeader';

import AccountSetting from './accountSetting';
import { useTranslation } from 'react-i18next';

const Container = () => {
    const { t } = useTranslation();

    const containerRef = useRef<HTMLDivElement>(null);

    return (
        <PageContent ref={containerRef} className="overflow-y-auto">
            <AccountSetting />
        </PageContent>
    );
};

export default Container;
