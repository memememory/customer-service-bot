'use client';

import { MouseEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Dropdown, Menu, Message, Modal, Button, Popover } from '@arco-design/web-react';

import { BiSolidMessageDetail } from 'react-icons/bi';
import { RiChatVoiceAiFill } from 'react-icons/ri';

import AppEditModal from '@/app/components/App/AppEditModal';
import AppDuplicateModal from '@/app/components/App/AppDuplicateModal';
import Avatar from '@/app/components/Widget/Avatar';
import { IconMore, IconEdit, IconCopy, IconDelete, IconExclamationCircleFill } from '@arco-design/web-react/icon';
import { deleteApp, copyApp } from '@/services/app';
import { AppInfo, AppModesEnum, AppType } from '@/types/app';
import { formatLocaleTime } from '@/utils/dayjs';
import ModalBox from '@/app/components/Widget/Modal';

import AppIcon from '@/app/components/App/AppIcon';
import SiteLogo from '@/assets/logo/logo-site.png';
import IconCreatLLM from '@/assets/icons/creatLLM.svg';
import IconCreatTTS from '@/assets/icons/creatTTS.svg';
import Image from 'next/image';
import Item from '@arco-design/web-react/es/Breadcrumb/item';

export type DatasetCardProps = {
    appInfo: AppInfo;
    onDelete?: (id: string) => void;
    onUpdate?: (appInfo: AppInfo) => void;
    onCopyApp?: (appInfo: AppInfo) => void;
};

const DatasetCard = ({ appInfo, onDelete, onUpdate, onCopyApp }: DatasetCardProps) => {
    const { t } = useTranslation();
    const router = useRouter();

    const onClickCard = (appId: string, mode: string) => {
        if (mode === 'chat') {
            router.push(`/appold/config?appId=${appId}`);
        } else {
            router.push(`/app/workFlow?appId=${appId}`);
        }
    };

    const [createAppVisible, setCreateAppVisible] = useState(false);
    const [copyAppVisible, setCopyAppVisible] = useState(false);
    const [delAppVisible, setDelAppVisible] = useState(false);

    const onClickMenu = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
    };
    // 删除agent
    const onClickDelete = () => {
        deleteApp({ id: appInfo.id }).then((res) => {
            if (res.success) {
                Message.success(t('common.api.actionSuccess'));
                onDelete && onDelete(appInfo.id);
            }
        });
    };
    // 复制agent
    const onClickCopy = () => {
        let name = appInfo.name + '_副本';
        console.log(name);
        copyApp({
            id: appInfo.id,
            name: name,
            group_id: appInfo.group_id,
        }).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            onCopyApp(res);
        });
    };
    // 编辑
    const onClickEdit = (appId: string, mode: string) => {
        if (mode === 'chat') {
            setCreateAppVisible(true);
        } else {
            router.push(`/app/workFlow?appId=${appId}`);
        }
    };
    const cardOperationMenus = (
        <Menu onClick={onClickMenu} className="w-[120px] rounded-xl p-2">
            <Menu.Item key="1" onClick={() => onClickEdit(appInfo.id, appInfo.mode)}>
                <IconEdit className="mr-2" />
                {t('app.editApp')}
            </Menu.Item>
            <Menu.Item key="2" onClick={onClickCopy}>
                <IconCopy className="mr-2" />
                {t('app.duplicate')}
            </Menu.Item>
            <Menu.Item key="3" onClick={() => setDelAppVisible(true)}>
                <span className="text-rose-500">
                    <IconDelete className="mr-2" />
                    {t('common.operation.delete')}
                </span>
            </Menu.Item>
        </Menu>
    );

    return (
        <>
            <div
                className="group flex flex-col grow justify-between col-span-1 pt-4 pb-3 px-4 border rounded-xl min-h-[180px] bg-[rgba(247,248,250,0.7)]
                 transition-all duration-300 ease-in-out cursor-pointer hover:shadow-md hover:border-[#2563EB] hover:bg-[#E3F3FF]"
                data-disable-nprogress={true}
                onClick={(e) => {
                    e.preventDefault();
                    onClickCard(appInfo.id, appInfo.mode);
                }}
            >
                <div className="flex items-start gap-3 grow-0 shrink-0">
                    <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-lg overflow-hidden bg-white">
                        {appInfo.icon ? (
                            <AppIcon url={appInfo.icon} width={48} height={48} />
                        ) : appInfo.mode.includes(AppModesEnum.Voice) ? (
                            <RiChatVoiceAiFill className="w-6 h-6 text-primary-600" />
                        ) : (
                            <BiSolidMessageDetail className="w-6 h-6 text-indigo-600" />
                        )}
                    </div>
                    <div className="grow w-0">
                        <div className="flex items-center text-sm leading-[22px]">
                            <Popover position="bl" content={<span>{appInfo.name}</span>}>
                                <div className="font-semibold text-neutral-850 truncate">{appInfo.name}</div>
                            </Popover>
                            {appInfo.mode
                                .split('|')
                                .filter((mode) => ['text', 'voice', 'chat'].includes(mode))
                                .map((mode) => {
                                    switch (mode) {
                                        case 'text':
                                            return (
                                                <div key={mode} className="py-1 px-2 bg-[#ECF3FF] text-xs text-[#2563EB] ml-2 rounded shrink-0">
                                                    {t('app.modeType.text')}
                                                </div>
                                            );
                                        case 'voice':
                                            return (
                                                <div key={mode} className="py-1 px-2 bg-[#ECFBF6] text-xs text-[#38B58D] ml-2 rounded shrink-0">
                                                    {t('app.modeType.voice')}
                                                </div>
                                            );
                                        case 'chat':
                                            return (
                                                <div key={mode} className="py-1 px-2 bg-[#ECFBF6] text-xs text-[#38B58D] ml-2 rounded shrink-0">
                                                    {t('app.modeType.chat')}
                                                </div>
                                            );
                                        default:
                                            return null;
                                    }
                                })}
                            {/* {appInfo.mode
                                .split('|')
                                .filter((mode) => ['single', 'multi'].includes(mode))
                                .map((mode) => (
                                    <div key={mode} className="py-1 px-2 bg-gray-150 text-xs text-[#252525] ml-2 shrink-0">
                                        {mode === 'single' ? '单任务型' : '多任务型'}
                                    </div>
                                ))} */}
                        </div>
                        <Popover position="bl" content={<span>{appInfo.description}</span>}>
                            <div className="h-auto max-h-[60px] text-sm leading-5 text-gray-550 overflow-hidden line-clamp-3 mt-1">
                                {appInfo.description}
                            </div>
                        </Popover>
                    </div>
                </div>

                <div className="flex items-center justify-between h-[32px] ">
                    <div className="flex flex-1 items-center ">
                        <div className="flex items-center ">
                            <div className="w-5 h-5 rounded-full mr-2">
                                <Avatar name={appInfo?.updated_by || '-'} size={20} />
                            </div>
                            <div className="text-xs text-[#93A3BC] mr-4">
                                {appInfo.updated_by} · {t('app.lastEditedTime')} {formatLocaleTime(appInfo.updated_time, 'MM-DD HH:mm')}
                            </div>
                        </div>
                        <div className=" bg-[#E5E6EB] flex-shrink-0 text-xs px-2 leading-5 text-[#4E5969] rounded">
                            {appInfo.status == 'normal' ? '已发布' : '草稿'}
                        </div>
                    </div>
                    <Dropdown droplist={cardOperationMenus} trigger="click" position="br">
                        <div
                            className="flex items-center justify-center w-6 h-6 rounded transition-all duration-300 ease-in-out hover:bg-zinc-150"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                            }}
                        >
                            <IconMore className="w-4 h-4" />
                        </div>
                    </Dropdown>
                </div>
            </div>
            {createAppVisible && (
                <AppEditModal visible={createAppVisible} appInfo={appInfo} onClose={() => setCreateAppVisible(false)} onSuccess={onUpdate} />
            )}
            {/* {copyAppVisible && (
                <AppDuplicateModal visible={copyAppVisible} appInfo={appInfo} onClose={() => setCopyAppVisible(false)} onSuccess={onCopyApp} />
            )} */}
            {delAppVisible && (
                <ModalBox
                    visible={delAppVisible}
                    alignCenter={true}
                    closable={false}
                    onCancel={() => setDelAppVisible(false)}
                    className="sm:min-w-[400px]"
                    footer={null}
                >
                    <div className="text-center">
                        <div className="mb-6 font-bold flex items-center justify-center leading-5">
                            <IconExclamationCircleFill className="text-[#EF971C] mr-2 w-5 h-5" />
                            {t('app.deleteAppConfirmTitle')}
                        </div>
                        <div className="mb-6">{t('app.deleteAppConfirmContent')}</div>
                        <div className="flex justify-center items-center mb-0">
                            <Button className="h-8 w-16 rounded-lg" onClick={() => setDelAppVisible(false)}>
                                {t('appAnnotation.batchModal.cancel')}
                            </Button>
                            <Button className="h-8 w-16 ml-3 rounded-lg" type="primary" onClick={onClickDelete}>
                                {t('appAnnotation.batchModal.ok')}
                            </Button>
                        </div>
                    </div>
                </ModalBox>
            )}
        </>
    );
};

export default DatasetCard;
