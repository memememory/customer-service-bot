'use client';

import { MouseEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Dropdown, Menu, Message, Modal } from '@arco-design/web-react';

import AppEditModal from '@/app/components/App/AppEditModal';
import AppDuplicateModal from '@/app/components/App/AppDuplicateModal';

import { IconMore } from '@arco-design/web-react/icon';
import IconRobot from '@/assets/icons/robot.svg';

import useRequest from '@/hooks/useRequest';
import { deleteApp } from '@/services/app';

import classNames from '@/utils/classnames';
import { AppInfo } from '@/types/app';

export type DatasetCardProps = {
    appInfo: AppInfo;
    onDelete?: (id: string) => void;
    onUpdate?: (appInfo: AppInfo) => void;
    onCopyApp?: (appInfo: AppInfo) => void;
};

const DatasetCard = ({ appInfo, onDelete, onUpdate, onCopyApp }: DatasetCardProps) => {
    const { t } = useTranslation();
    const router = useRouter();

    const onClickCard = (appId: string) => {
        router.push(`/app/config?appId=${appId}`);
    };

    const [createAppVisible, setCreateAppVisible] = useState(false);
    const [copyAppVisible, setCopyAppVisible] = useState(false);

    const onClickMenu = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
    };

    const onClickDelete = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        Modal.confirm({
            title: t('app.deleteAppConfirmTitle'),
            content: t('app.deleteAppConfirmContent'),
            okButtonProps: { status: 'danger' },
            onOk: () => {
                return deleteApp({ id: appInfo.id }).then((res) => {
                    if (res.success) {
                        Message.success(t('common.api.actionSuccess'));
                        onDelete && onDelete(appInfo.id);
                    }
                });
            },
        });
    };

    const cardOperationMenus = (
        <Menu onClick={onClickMenu}>
            <Menu.Item key="1" onClick={() => setCreateAppVisible(true)}>
                {t('app.editApp')}
            </Menu.Item>
            <Menu.Item key="2" onClick={() => setCopyAppVisible(true)}>
                {t('app.duplicate')}
            </Menu.Item>
            {/* <Menu.Item key="logs">{t('app.logs')}</Menu.Item> */}
            <Menu.Item key="3" onClick={onClickDelete}>
                <span className="text-rose-500">{t('common.operation.delete')}</span>
            </Menu.Item>
        </Menu>
    );

    return (
        <>
            <div
                className="group flex flex-col grow col-span-1 border rounded shadow-sm min-h-[174px] bg-white transition-all duration-300 ease-in-out cursor-pointer hover:shadow-md"
                data-disable-nprogress={true}
                onClick={(e) => {
                    e.preventDefault();
                    onClickCard(appInfo.id);
                }}
            >
                <div className="flex pt-4 px-4 pb-2 items-center gap-3 grow-0 shrink-0">
                    <div
                        className={classNames(
                            'w-10 h-10 shrink-0 flex items-center justify-center p-2.5 bg-sky-50 rounded border-[0.5px] border-primary-600/[.5]'
                            // !appInfo.embedding_available && 'opacity-50 hover:opacity-100'
                        )}
                    >
                        <IconRobot className="w-6 h-6 shrink-0 fill-primary-600" />
                    </div>
                    <div className="grow w-0">
                        <div className="flex items-center text-sm leading-5 font-semibold text-neutral-850">
                            <div
                                className={classNames(
                                    'truncate'
                                    // !appInfo.embedding_available && 'opacity-50 hover:opacity-100'
                                )}
                                title={appInfo.name}
                            >
                                {appInfo.name}
                            </div>
                        </div>
                        <div className="flex items-center text-xs leading-5 text-gray-550">
                            <div
                                className={classNames(
                                    'truncate'
                                    // (!appInfo.embedding_available || !appInfo.document_count) && 'opacity-50'
                                )}
                            >
                                <span>{t('app.types.chatbot').toLocaleUpperCase()}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div
                    className={classNames(
                        'grow mb-2 px-[14px] max-h-[60px] text-xs leading-5 text-gray-550 overflow-hidden line-clamp-3'
                        // tags.length ? 'line-clamp-2' : 'line-clamp-4',
                        // !appInfo.embedding_available && 'opacity-50 hover:opacity-100'
                    )}
                    title={appInfo.description}
                >
                    {appInfo.description}
                </div>
                <div className="shrink-0 flex items-center justify-between h-[40px] px-4 py-2 pr-2 pb-4">
                    <div className="grow"></div>
                    <Dropdown droplist={cardOperationMenus} trigger="click" position="br">
                        <div
                            className="flex items-center justify-center w-8 h-6 rounded transition-all duration-300 ease-in-out hover:bg-zinc-150"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                            }}
                        >
                            <IconMore />
                        </div>
                    </Dropdown>
                </div>
            </div>
            {createAppVisible && (
                <AppEditModal visible={createAppVisible} appInfo={appInfo} onClose={() => setCreateAppVisible(false)} onSuccess={onUpdate} />
            )}
            {copyAppVisible && (
                <AppDuplicateModal visible={copyAppVisible} appInfo={appInfo} onClose={() => setCopyAppVisible(false)} onSuccess={onCopyApp} />
            )}
        </>
    );
};

export default DatasetCard;
