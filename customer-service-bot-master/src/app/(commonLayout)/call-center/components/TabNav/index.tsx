'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';

interface TabNavProps {
    activeTab: 'strategy' | 'task';
}

const TabNav = ({ activeTab }: TabNavProps) => {
    const router = useRouter();
    const { t } = useTranslation();

    const tabs = [
        { key: 'strategy' as const, label: t('callCenter.tabs.strategy'), path: '/call-center/strategy' },
        { key: 'task' as const, label: t('callCenter.tabs.task'), path: '/call-center/task' },
    ];

    return (
        <div className="flex items-center gap-4 mb-4">
            {tabs.map((tab) => (
                <div
                    key={tab.key}
                    className={classNames(
                        'px-3 py-1.5 text-sm cursor-pointer rounded-md transition-colors',
                        activeTab === tab.key
                            ? 'text-primary-600 font-semibold border-b-2 border-primary-600'
                            : 'text-gray-500 hover:text-gray-700'
                    )}
                    onClick={() => router.push(tab.path)}
                >
                    {tab.label}
                </div>
            ))}
        </div>
    );
};

export default TabNav;
