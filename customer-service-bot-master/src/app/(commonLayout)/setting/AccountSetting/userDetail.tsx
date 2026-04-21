'use client';

import { useTranslation } from 'react-i18next';
import Avatar from '@/app/components/Widget/Avatar';
import { useAppContext } from '@/context/AppContext';
import { useState } from 'react';
import Operations from '@/assets/icons/Operations.svg';

export default function UserDeatil() {
    const { t } = useTranslation();
    const { userInfo } = useAppContext();
    const textEllipsis =
        'bg-primary-50 text-primary-600 text-sm pt-1 pb-1 pr-2 pl-2 rounded-md mr-2 mt-1 mb-1 overflow-hidden whitespace-nowrap text-ellipsis  max-w-[200px]';

    return (
        <>
            <div className="flex-1 p-6">
                <div className="flex items-center h-14">
                    <Avatar name={userInfo?.name || '-'} size={32} />
                    <div className="ml-4 ">
                        <h1 className="font-bold">{userInfo?.name}</h1>
                        <span>{userInfo?.email}</span>
                    </div>
                </div>
                <div className="flex justify-between items-center h-9 mt-2">
                    <div>{t('accountSettings.content.name')}</div>
                    <div className="text-[#252525] border pl-3 pr-3 pt-1 pb-1 border-gray-200 rounded-md">{userInfo?.name}</div>
                </div>
                <div className="pt-4 pb-4 border-b border-t mt-4">
                    <div className="flex justify-between items-center h-9">
                        <div>{t('accountSettings.content.email')}</div>
                        <div className="text-gray-400">{userInfo?.email}</div>
                    </div>
                    {/* <div className="flex justify-between items-center h-9">
                        <div>{t('accountSettings.content.type')}</div>
                        <div className="text-gray-400">{userInfo.is_super_admin ? '超级管理员' : '企业管理员'}</div>
                    </div> */}
                </div>

                <div className="font-bold pt-1 pb-1 mt-4 mb-4">{t('accountSettings.content.role')}</div>
                <div>
                    <p>{t('accountSettings.content.companyAdmin')}</p>
                    <div className="flex items-center flex-wrap mb-3">
                        {Object.keys(userInfo.group_infos).map(
                            (key, index) =>
                                userInfo.group_infos[key].is_admin && (
                                    <div key={index} className={textEllipsis}>
                                        {userInfo.group_infos[key].group_name}
                                    </div>
                                )
                        )}
                    </div>
                </div>
                <div>
                    <p>{t('accountSettings.content.teamAdmin')}</p>
                    <div className="flex items-center flex-wrap mb-3">
                        {Object.keys(userInfo.team_infos)
                            .filter((key) => userInfo.team_infos[key].is_admin)
                            .map((key, index) => (
                                <div key={index} className={textEllipsis}>
                                    {userInfo.team_infos[key].team_name}
                                </div>
                            ))}
                    </div>
                </div>
                <div>
                    <p>{t('accountSettings.content.operator')}</p>
                    <div className="flex items-center ">
                        {Object.keys(userInfo.team_infos)
                            .filter((key) => userInfo.team_infos[key].is_operator)
                            .map((key, index) => (
                                <div key={index} className={textEllipsis}>
                                    {userInfo.team_infos[key].team_name}
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </>
    );
}
