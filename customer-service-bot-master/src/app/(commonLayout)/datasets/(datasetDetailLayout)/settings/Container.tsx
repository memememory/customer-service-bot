'use client';
import { useTranslation } from 'react-i18next';
import SettingsForm from '@/app/components/Datasets/Settings';

const Container = () => {
    const { t } = useTranslation();
    return (
        <div className="grow flex flex-col overflow-hidden">
            <div className="py-3 border-b border-gray-200">
                <h1 className="m-0 text-base font-medium leading-6 text-gray-850">{t('datasetSettings.title')}</h1>
                <p className="mt-1 text-xs font-normal leading-5 text-gray-550">{t('datasetSettings.desc')}</p>
            </div>
            <div className="grow pt-5 overflow-y-auto">
                <SettingsForm />
            </div>
        </div>
    );
};

export default Container;
