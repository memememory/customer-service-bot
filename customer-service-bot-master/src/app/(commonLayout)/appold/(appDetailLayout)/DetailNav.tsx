'use client';

import { useEffect, useState, memo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { IconFile, IconRobot, IconSettings } from '@arco-design/web-react/icon';
import Navbar from '@/app/components/Widget/Navbar';

const DetailNav = ({ onChange }: { onChange?: (val: string) => void }) => {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    // const isInDocumentPage = pathname.includes('/document');
    // const isInDetailPage = pathname.includes('/detail');

    const searchParams = useSearchParams();
    const appId = searchParams.get('appId');

    const [activePage, setActivePage] = useState('config');

    const detailPageMenus = [
        { value: 'config', text: t('appDebug.orchestrate') },
        { value: 'logs', text: t('appLog.title') },
        { value: 'mark', text: t('appAnnotation.title') },
        // { value: 'hotQuestion', text: '热点问题', icon: <IconFile /> },
        { value: 'synonym', text: t('appLog.synonym.title') },
    ];

    const onChangeNav = (val: string) => {
        // 使用 replace 方法替换当前历史记录条目，不刷新页面
        router.replace(`/appold/${val}?appId=${appId}`);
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

export default memo(DetailNav);
