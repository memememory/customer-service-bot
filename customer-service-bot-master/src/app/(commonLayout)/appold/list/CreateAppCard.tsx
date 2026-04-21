'use client';

import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

import CreateAppModal from '@/app/components/App/AppCreateModal';

import IconBlankTextPlus from '@/assets/icons/blankTextPlus.svg';
import IconFileTextPlus from '@/assets/icons/fileTextPlus.svg';
import IconImport from '@/assets/icons/import.svg';
import { AppInfo } from '@/types/app';


export type CreateAppCardProps = {
    onSuccess?: (appInfo: AppInfo) => void
}

const CreateAppCard: FC<CreateAppCardProps> = ({ onSuccess }) => {
    const { t } = useTranslation();
    const [createAppVisible, setCreateAppVisible] = useState(false);

    return (
        <>
            <div
                className="flex flex-col col-span-1 min-h-[174px] border rounded hover:bg-white hover:shadow-md transition-all duration-300 ease-in-out cursor-pointer"
            >
                <div className="px-6 py-4 text-xs">
                    <div className="font-semibold leading-5 text-gray-550">{t('app.createApp')}</div>
                    <div className="group p-1 mt-1 flex items-center font-normal leading-5 rounded hover:bg-gray-75 transition-all duration-300 ease-in-out cursor-pointer" onClick={() => setCreateAppVisible(true)}>
                        <IconBlankTextPlus className="w-[18px] h-[18px] fill-gray-550 group-hover:fill-primary-600" />
                        <div className="ml-1 pt-[2px] text-gray-550 group-hover:text-primary-600">
                            {t('app.newApp.startFromBlank')}
                        </div>
                    </div>
                    <div className="group p-1 mt-1 flex items-center font-normal leading-5 rounded hover:bg-gray-75 transition-all duration-300 ease-in-out cursor-pointer">
                        <IconFileTextPlus className="w-[18px] h-[18px] fill-gray-550 group-hover:fill-primary-600" />
                        <div className="ml-1 pt-[2px] text-gray-550 group-hover:text-primary-600">
                            {t('app.newApp.startFromTemplate')}
                        </div>
                    </div>
                </div>
                <div className="mt-auto border-t px-6 py-2 text-xs">
                    <div className="group px-2 py-2 flex items-center text-gray-550 rounded hover:bg-gray-75 transition-all duration-300 ease-in-out">
                        <IconImport className="w-[18px] h-[18px] fill-gray-550 group-hover:fill-primary-600" />
                        <div className="ml-1 group-hover:text-primary-600">
                            {t('app.importDSL')}
                        </div>
                    </div>
                </div>
            </div>
            {
                createAppVisible && (
                    <CreateAppModal
                        visible={createAppVisible}
                        onClose={() => setCreateAppVisible(false)}
                        onSuccess={(newAppInfo) => {
                            setCreateAppVisible(false);
                            onSuccess(newAppInfo);
                        }}
                    />
                )
            }
        </>
    );
};

export default CreateAppCard;
