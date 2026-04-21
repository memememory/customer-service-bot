'use client';

import { useRef, memo } from 'react';

import PageContent from '@/app/components/CommonLayout/PageContent';
import ContentHeader from '@/app/components/CommonLayout/ContentHeader';

import FilterWidget from './FilterWidget';
import AppList from './AppList';
import { useTranslation } from 'react-i18next';

const Container = () => {
    const { t } = useTranslation();

    const containerRef = useRef<HTMLDivElement>(null);
    return (
        <PageContent ref={containerRef} className="overflow-y-auto">
            <ContentHeader
                className="sticky top-0 left-0 right-0 z-10 h-16 px-6 pt-6 pb-2 shrink-0 backdrop-blur-md bg-white/80"
                moduleTitle={t('common.menus.apps')}
            >
                {/* <FilterWidget /> */}
            </ContentHeader>
            <AppList containerRef={containerRef} />
        </PageContent>
    );
};

export default memo(Container);
