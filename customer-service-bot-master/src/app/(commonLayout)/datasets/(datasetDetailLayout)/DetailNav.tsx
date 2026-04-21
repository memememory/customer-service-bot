'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { IconFile, IconExperiment, IconSettings } from '@arco-design/web-react/icon';
import Navbar from '@/app/components/Widget/Navbar';

const DetailNav = ({ onChange }: { onChange?: (val: string) => void }) => {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    // const isInDocumentPage = pathname.includes('/document');
    // const isInDetailPage = pathname.includes('/detail');

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');

    const [activePage, setActivePage] = useState('documents');

    const detailPageMenus = [
        { value: 'documents', text: t('common.datasetMenus.documents'), icon: <IconFile /> },
        { value: 'recallTest', text: t('common.datasetMenus.hitTesting'), icon: <IconExperiment /> },
        { value: 'settings', text: t('common.datasetMenus.settings'), icon: <IconSettings /> },
    ];

    const onChangeNav = (val: string) => {
        router.push(`/datasets/${val}?datasetId=${datasetId}`);
        setActivePage(val);
        onChange?.(val);
    };

    useEffect(() => {
        const pathArr = pathname.split('/').filter((item) => item !== '');
        const activeNav = pathArr[1];
        setActivePage(activeNav);
        onChange?.(activeNav);
    }, [pathname]);

    return (
        <div className="flex justify-center pb-4">
            <Navbar active={activePage} onChange={onChangeNav} options={detailPageMenus} />
        </div>
    );
};

export default DetailNav;
